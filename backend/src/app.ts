import Fastify, { type FastifyInstance } from "fastify";
import authPlugin from "./plugins/auth.js";

export async function buildApp(): Promise<FastifyInstance> {
  const app: FastifyInstance = Fastify({ logger: true });

  await app.register(authPlugin);
  app.get("/api/health", async () => {
    return { status: "ok" };
  });
  return app;
}
