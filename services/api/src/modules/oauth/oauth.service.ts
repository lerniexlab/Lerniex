import crypto from "node:crypto";
import { ApiError } from "../../utils/api-error";
import type { OAuthProviderName, OAuthUser } from "./oauth.types";
import { oauthProvider } from "./providers/oauth.provider";

export const oauthService = {
  async getAuthorizationUrl(provider: OAuthProviderName): Promise<string> {
    if (provider !== "google" && provider !== "github") {
      throw ApiError.badRequest(`Unsupported OAuth provider: ${provider}`);
    }

    const state = crypto.randomBytes(16).toString("base64url");
    const codeChallenge = crypto.randomBytes(32).toString("base64url");
    const nonce = crypto.randomBytes(16).toString("base64url");

    return oauthProvider.getAuthorizationUrl(provider, {
      state,
      codeChallenge,
      nonce,
    });
  },

  async exchangeCode(
    provider: OAuthProviderName,
    code: string,
    codeVerifier: string,
    nonce?: string,
  ): Promise<OAuthUser> {
    if (provider !== "google" && provider !== "github") {
      throw ApiError.badRequest(`Unsupported OAuth provider: ${provider}`);
    }

    return oauthProvider.exchangeCode(provider, {
      code,
      codeVerifier,
      nonce,
    });
  },
};
