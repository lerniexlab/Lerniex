import { createRemoteJWKSet, jwtVerify } from "jose";
import { env } from "../../../config/env";
import { ApiError } from "../../../utils/api-error";
import type {
  OAuthAuthorizationParams,
  OAuthExchangeParams,
  OAuthProviderConfig,
  OAuthProviderName,
  OAuthUser,
} from "../oauth.types";

interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in?: number;
  id_token?: string;
  scope?: string;
}

interface GoogleClaims {
  sub: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
  nonce?: string;
}

interface GitHubUser {
  id: number;
  name: string | null;
  login: string;
  avatar_url: string;
}

interface GitHubEmail {
  email: string;
  primary: boolean;
  verified: boolean;
}

export class OAuthProviderClass {
  private readonly googleJwks = createRemoteJWKSet(
    new URL("https://www.googleapis.com/oauth2/v3/certs"),
  );

  private readonly endpoints = {
    google: {
      authorization: "https://accounts.google.com/o/oauth2/v2/auth",
      token: "https://oauth2.googleapis.com/token",
    },
    github: {
      authorization: "https://github.com/login/oauth/authorize",
      token: "https://github.com/login/oauth/access_token",
    },
  } as const;

  constructor(private readonly config: Record<OAuthProviderName, OAuthProviderConfig>) {}

  getAuthorizationUrl(provider: OAuthProviderName, params: OAuthAuthorizationParams): string {
    const config = this.config[provider];

    if (provider === "google" && !params.nonce) {
      throw ApiError.badRequest("Google OAuth requires a nonce");
    }

    const url = new URL(this.endpoints[provider].authorization);

    url.search = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: config.callbackUrl,
      response_type: "code",
      scope: provider === "google" ? "openid email profile" : "read:user user:email",
      state: params.state,
      code_challenge: params.codeChallenge,
      code_challenge_method: "S256",
    }).toString();

    return url.toString();
  }

  async exchangeCode(provider: OAuthProviderName, params: OAuthExchangeParams): Promise<OAuthUser> {
    const config = this.config[provider];

    const body = new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: config.callbackUrl,
      grant_type: "authorization_code",
      code: params.code,
      code_verifier: params.codeVerifier,
    });

    const response = await fetch(this.endpoints[provider].token, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      throw ApiError.forbidden("Failed to exchange authorization code with provider");
    }

    const tokens = (await response.json()) as TokenResponse;

    if (!tokens.access_token) {
      throw ApiError.forbidden("No access token returned from OAuth provider");
    }

    if (provider === "google") {
      return this.getGoogleUser(tokens, params.nonce);
    }

    return this.getGitHubUser(tokens);
  }

  private async getGoogleUser(tokens: TokenResponse, expectedNonce?: string): Promise<OAuthUser> {
    if (!tokens.id_token || !expectedNonce) {
      throw ApiError.badRequest("Google ID token or nonce missing");
    }

    const { payload } = await jwtVerify(tokens.id_token, this.googleJwks, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience: this.config.google.clientId,
    });

    const claims = payload as GoogleClaims;

    if (
      !claims.sub ||
      claims.nonce !== expectedNonce ||
      claims.email_verified !== true ||
      !claims.email
    ) {
      throw ApiError.unauthorized("Invalid Google identity or unverified email");
    }

    return {
      provider: "google",
      providerUserId: claims.sub,
      email: claims.email,
      emailVerified: true,
      name: claims.name ?? null,
      avatarUrl: claims.picture ?? null,
    };
  }

  private async getGitHubUser(tokens: TokenResponse): Promise<OAuthUser> {
    const headers = {
      Authorization: `Bearer ${tokens.access_token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "Lerniex",
    };

    const [userResponse, emailResponse] = await Promise.all([
      fetch("https://api.github.com/user", {
        headers,
        signal: AbortSignal.timeout(10_000),
      }),
      fetch("https://api.github.com/user/emails", {
        headers,
        signal: AbortSignal.timeout(10_000),
      }),
    ]);

    if (!userResponse.ok || !emailResponse.ok) {
      throw ApiError.unauthorized("GitHub profile retrieval failed");
    }

    const user = (await userResponse.json()) as GitHubUser;
    const emails = (await emailResponse.json()) as GitHubEmail[];

    const email = emails.find((item) => item.primary && item.verified);

    if (!user.id || !email) {
      throw ApiError.unauthorized("GitHub verified primary email not available");
    }

    return {
      provider: "github",
      providerUserId: String(user.id),
      email: email.email,
      emailVerified: true,
      name: user.name ?? user.login,
      avatarUrl: user.avatar_url ?? null,
    };
  }
}

export const oauthProvider = new OAuthProviderClass({
  google: {
    clientId: env.GOOGLE_CLIENT_ID,
    callbackUrl: env.GOOGLE_REDIRECT_URI,
    clientSecret: env.GOOGLE_CLIENT_SECRET,
  },
  github: {
    clientId: env.GITHUB_CLIENT_ID,
    callbackUrl: env.GITHUB_REDIRECT_URI,
    clientSecret: env.GITHUB_CLIENT_SECRET,
  },
});
