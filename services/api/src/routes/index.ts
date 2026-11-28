import type { FastifyInstance } from "fastify";
import { adminRoutes } from "../modules/admin";
import { authRoutes } from "../modules/auth";
import { learningRoutes } from "../modules/learning";
import { oauthRoutes } from "../modules/oauth";
import { practicalRoutes } from "../modules/practical";
import { runCodeRoutes } from "../modules/run-code";
import { usersRoutes } from "../modules/users";

export async function routes(fastify: FastifyInstance) {
  fastify.register(authRoutes, { prefix: "/auth" });
  fastify.register(oauthRoutes, { prefix: "/oauth" });
  fastify.register(usersRoutes, { prefix: "/users" });
  fastify.register(learningRoutes, { prefix: "/learning" });
  fastify.register(practicalRoutes, { prefix: "/practical" });
  fastify.register(runCodeRoutes, { prefix: "/run-code" });
  fastify.register(adminRoutes, { prefix: "/admin" });
}
