import type { CookieSerializeOptions } from "@fastify/cookie";
import { env } from "../config/env";

const isProduction = env.NODE_ENV === "production";

export const ACCESS_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax",
  path: "/",
  maxAge: 15 * 60, // 15 minutes
} satisfies CookieSerializeOptions;

export const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax",
  path: "/",
  maxAge: 7 * 24 * 60 * 60, // 7 days
} satisfies CookieSerializeOptions;

// In production HTTPS, prefix with __Host- for RFC 6265bis security.
// In development HTTP, omit prefix because browsers reject __Host- without secure: true.
export const ACCESS_TOKEN_COOKIE_NAME = isProduction ? "__Host-access_token" : "access_token";

export const REFRESH_TOKEN_COOKIE_NAME = isProduction ? "__Host-refresh_token" : "refresh_token";
