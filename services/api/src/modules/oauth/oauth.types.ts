export type OAuthProviderName = "google" | "github";

export interface OAuthProviderConfig {
  clientId: string;
  clientSecret: string;
  callbackUrl: string;
}

export interface OAuthAuthorizationParams {
  state: string;
  codeChallenge: string;
  nonce?: string;
}

export interface OAuthExchangeParams {
  code: string;
  codeVerifier: string;
  nonce?: string;
}

export interface OAuthUser {
  provider: OAuthProviderName;
  providerUserId: string;

  email: string;
  emailVerified: boolean;

  name: string | null;
  avatarUrl: string | null;
}
