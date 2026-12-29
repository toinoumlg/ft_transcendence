import fp from "fastify-plugin";
import type { FastifyInstance } from "fastify";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";

export default fp(
    async function swaggerPlugin(app: FastifyInstance): Promise<void> {
        await app.register(swagger, {
            openapi: {
                openapi: '3.0.0',
                info: {
                    title: 'ft_transcendence API',
                    description: 'ft_transcendence swagger-ui',
                    version: '0.1.0'
                },
                servers: [
                    {
                        url: `/`,
                        description: 'Current server'
                    }
                ],
                tags: [
                    { name: 'health', description: 'Healthcheck' },
                ],
            }
        });

        await app.register(swaggerUi, {
            routePrefix: '/api/docs',
        });

    },
    { name: "swagger-plugin" },
);