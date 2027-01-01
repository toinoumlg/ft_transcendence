import Fastify, { type FastifyInstance } from "fastify";
import { aiRoutes } from "./modules/ai/ai.routes.js";
import authPlugin from "./plugins/auth.js";
import swaggerPlugin from "./plugins/swagger.js";

export async function buildApp(): Promise<FastifyInstance> {
  const app: FastifyInstance = Fastify({ logger: true });

  await app.register(swaggerPlugin);
  await app.register(authPlugin);
  await app.register(aiRoutes);

  app.get("/api/health", async () => {
    return { status: "ok" };
  });
  return app;
}