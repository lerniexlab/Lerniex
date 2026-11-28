import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import fastify, { type FastifyServerOptions } from "fastify";
import { corsOptions } from "./config/cors";
import {
  authPlugin,
  rateLimitPlugin,
  registerErrorHandler,
  registerZodValidator,
  sessionPlugin,
  utilsPlugin,
} from "./plugins";
import { routes } from "./routes";

export function buildApp(options: FastifyServerOptions = {}) {
  const app = fastify({
    logger: options.logger ?? {
      level: "info",
      transport: {
        target: "pino-pretty",
        options: { colorize: true, translateTime: "SYS:standard", ignore: "pid,hostname" },
      },
    },
    ...options,
  });

  app.register(cors, corsOptions);
  app.register(cookie);
  app.register(authPlugin);
  app.register(rateLimitPlugin);
  app.register(sessionPlugin);
  app.register(utilsPlugin);
  registerZodValidator(app);
  registerErrorHandler(app);
  app.register(routes, { prefix: "/api" });
  return app;
}

export const app = buildApp();
