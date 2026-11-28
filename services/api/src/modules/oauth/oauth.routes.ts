import type { FastifyInstance } from "fastify";
import { oauthController } from "./oauth.controller";

export async function oauthRoutes(fastify: FastifyInstance) {
  fastify.get("/:provider", oauthController.authorizationUrl);
  fastify.post("/:provider/callback", oauthController.callback);
}
