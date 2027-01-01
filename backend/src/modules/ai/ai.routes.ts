import type { FastifyInstance } from "fastify";
import { z } from "zod";
import {
  presetStreamRequestSchema,
  videoTagEntrySchema,
  zodToFieldErrors,
} from "@ft_transcendence/shared";
import {
  addVideoTags,
  getVideoTags,
  streamHapticPreset,
} from "./ai.service.js";

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_MAX = 15;
const RATE_LIMIT_WINDOW_MS = 60_000;

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) return false;
  entry.count += 1;
  return true;
}

const batchTagsSchema = z.array(videoTagEntrySchema).min(1).max(200);

export async function aiRoutes(app: FastifyInstance): Promise<void> {
  app.get<{ Params: { videoId: string } }>(
    "/api/ai/tags/:videoId",
    async (request) => {
      return {
        videoId: request.params.videoId,
        tags: getVideoTags(request.params.videoId),
      };
    },
  );

  app.post("/api/ai/tags", async (request, reply) => {
    const parsed = batchTagsSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        error: "Invalid tags payload",
        fieldErrors: zodToFieldErrors(parsed.error),
      });
    }
    const saved = addVideoTags(parsed.data);
    return reply.code(201).send({ count: saved.length, tags: saved });
  });

  app.post("/api/ai/presets/stream", async (request, reply) => {
    const ip = request.ip || "unknown";
    if (!checkRateLimit(ip)) {
      return reply.code(429).send({ error: "Rate limit exceeded" });
    }

    const parsed = presetStreamRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        error: "Invalid preset request",
        fieldErrors: zodToFieldErrors(parsed.error),
      });
    }

    reply.raw.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    });

    for await (const chunk of streamHapticPreset(parsed.data)) {
      reply.raw.write(`data: ${JSON.stringify(chunk)}\n\n`);
    }

    reply.raw.end();
  });
}