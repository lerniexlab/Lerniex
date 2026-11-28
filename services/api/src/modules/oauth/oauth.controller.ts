import type { FastifyReply, FastifyRequest } from "fastify";
import { ApiError } from "../../utils/api-error";
import { oauthService } from "./oauth.service";
import type { OAuthProviderName } from "./oauth.types";

export const oauthController = {
  async authorizationUrl(
    request: FastifyRequest<{ Params: { provider: OAuthProviderName } }>,
    reply: FastifyReply,
  ) {
    const provider = request.params.provider;
    if (!provider) {
      throw ApiError.badRequest("Missing provider parameter");
    }
    const url = await oauthService.getAuthorizationUrl(provider);
    return reply.redirect(url);
  },

  async callback(
    request: FastifyRequest<{ Params: { provider: OAuthProviderName } }>,
    reply: FastifyReply,
  ) {
    const provider = request.params.provider;
    const { code, codeVerifier, nonce } = request.body as {
      code: string;
      codeVerifier: string;
      nonce?: string;
    };

    if (!provider) {
      throw ApiError.badRequest("Missing provider parameter");
    }
    if (!code || !codeVerifier) {
      throw ApiError.badRequest("Missing code or codeVerifier in request body");
    }

    const user = await oauthService.exchangeCode(provider, code, codeVerifier, nonce);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "OAuth authentication successful",
      data: user,
    });
  },
};
