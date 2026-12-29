import type {FastifyInstance, FastifyRequest, FastifyReply} from "fastify";
import type {FastifyCookieOptions} from "@fastify/cookie";
import fp from "fastify-plugin";
import cookie from "@fastify/cookie";
import jwt from "@fastify/jwt";

declare module "fastify" {
    interface FastifyInstance {
        authenticate(request: FastifyRequest, reply: FastifyReply): Promise<void>;
    }
}

declare module "@fastify/jwt" {
    interface FastifyJWT {
        payload: { sub: string };
        user: { sub: string };
    }
}

export const AUTH_COOKIE_NAME = "access_token";

export default fp(
    async function authPlugin(app: FastifyInstance): Promise<void> {

        await app.register(cookie, {
            parseOptions: {},
        } satisfies FastifyCookieOptions);

        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            throw new Error("Missing JWT_SECRET environment variable.");
        }
        await app.register(jwt, {
            secret: jwtSecret,
            cookie: {cookieName: AUTH_COOKIE_NAME, signed: false},
            sign: {expiresIn: "15m"},
        });

        app.decorate(
            "authenticate",
            async (request: FastifyRequest, reply: FastifyReply) => {
                try {
                    await request.jwtVerify({onlyCookie: true});
                } catch {
                    return reply.code(401).send({message: "Unauthorized"});
                }
            },
        );
    },
    {name: "auth-plugin"},
);

export function setAuthCookie(reply: FastifyReply, token: string): void {
    reply.setCookie(AUTH_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 15,
    });
}

export function clearAuthCookie(reply: FastifyReply): void {
    reply.clearCookie(AUTH_COOKIE_NAME, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
    });
}
