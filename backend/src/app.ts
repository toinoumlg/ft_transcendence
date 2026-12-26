import Fastify, { type FastifyInstance } from "fastify";

export async function buildApp(): Promise<FastifyInstance> {
  const app: FastifyInstance = Fastify({ logger: true });

  app.get("/api/health", async () => {
    return { status: "ok" };
  });

  return app;
}
