import type { FastifyInstance } from "fastify";
import { SignJWT } from "jose";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { redis } from "../../src/clients/redis";
import { env } from "../../src/config/env";
import { ACCESS_TOKEN_COOKIE_NAME } from "../../src/constants/cookie.constants";
import { jwtService } from "../../src/services/jwt/jwt.service";
import { createTestApp } from "./helpers/create-test-app";

vi.mock("../../src/clients/redis", () => ({
  redis: {
    script: vi.fn().mockResolvedValue("api-test-rate-limit-script"),
    evalsha: vi.fn().mockResolvedValue([1, 1, 4, 60]),
    eval: vi.fn().mockResolvedValue([1, 1, 4, 60]),
  },
}));

vi.mock("../../src/jobs/queues/email.queue", () => ({
  emailQueue: { add: vi.fn().mockResolvedValue(undefined) },
}));

describe("API request lifecycle", () => {
  let app: FastifyInstance;

  beforeEach(async () => {
    app = await createTestApp();
  });

  afterEach(async () => {
    await app.close();
  });

  it("should reject registration payloads that fail the shared schema", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        email: "not-an-email",
        username: "ab",
        name: "",
        password: "short",
      },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({
      success: false,
      message: "Validation failed",
      code: "VALIDATION_ERROR",
    });
    const body = response.json<{ errors: { path: string }[] }>();
    expect(body.errors.map(({ path }) => path)).toEqual(
      expect.arrayContaining(["email", "username", "name", "password"]),
    );
  });

  it("should return a normalized error for an empty JSON body", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      headers: { "content-type": "application/json" },
      payload: "",
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({
      success: false,
      message: "Request body is required",
      code: "EMPTY_REQUEST_BODY",
    });
  });

  it("should reject invalid resource parameters before calling a repository", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/users/not-a-uuid",
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({
      success: false,
      code: "VALIDATION_ERROR",
    });
  });

  it("should require an access-token cookie on protected routes", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/auth/me",
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({
      success: false,
      message: "Authentication required",
      code: "API_ERROR",
    });
  });

  it("should reject malformed access tokens without reaching protected handlers", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/admin/dashboard",
      headers: { cookie: `${ACCESS_TOKEN_COOKIE_NAME}=not-a-jwt` },
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({
      success: false,
      message: "Invalid token",
      code: "API_ERROR",
    });
  });

  it("should reject refresh requests without a refresh-token cookie", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/auth/refresh",
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({
      success: false,
      message: "Unauthorized request",
      code: "API_ERROR",
    });
  });

  it("should reject login attempts when Redis reports the email rate limit is exhausted", async () => {
    vi.mocked(redis.evalsha).mockResolvedValueOnce([0, 5, 0, 60]);

    const response = await app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: { email: "learner@example.test", password: "correct-horse" },
    });

    expect(response.statusCode).toBe(429);
    expect(response.headers["retry-after"]).toBe("60");
    expect(response.json()).toMatchObject({
      success: false,
      code: "TOO_MANY_REQUESTS",
      message: "Too many requests. Please try again later.",
      details: { limit: 5, current: 5, retryAfter: 60 },
    });
  });

  it("should deny a valid student token on an admin-only route", async () => {
    const token = await jwtService.sign({
      sub: "7cb4b02a-b13e-48aa-a91b-e24f9397ff31",
      role: "student",
    });
    const response = await app.inject({
      method: "GET",
      url: "/api/admin/dashboard",
      headers: { cookie: `${ACCESS_TOKEN_COOKIE_NAME}=${token}` },
    });

    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({
      success: false,
      message: "Access denied: insufficient permissions",
      code: "API_ERROR",
    });
  });

  it("should return a generic error for expired access tokens without exposing token details", async () => {
    const now = Math.floor(Date.now() / 1000);
    const token = await new SignJWT({ role: "student" })
      .setProtectedHeader({ alg: "HS256", kid: env.JWT_ACCESS_TOEKN_KID })
      .setIssuer("lerniex-api")
      .setAudience("lerniex-web")
      .setSubject("7cb4b02a-b13e-48aa-a91b-e24f9397ff31")
      .setIssuedAt(now - 120)
      .setExpirationTime(now - 60)
      .sign(new TextEncoder().encode(env.JWT_ACCESS_TOKEN));
    const response = await app.inject({
      method: "GET",
      url: "/api/auth/me",
      headers: { cookie: `${ACCESS_TOKEN_COOKIE_NAME}=${token}` },
    });

    expect(response.statusCode).toBe(500);
    expect(response.json()).toMatchObject({
      success: false,
      message: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
    });
    expect(response.body).not.toContain(token);
    expect(response.body).not.toContain("JWTExpired");
  });

  it("should sanitize errors from access tokens with invalid claims", async () => {
    const token = await new SignJWT({ role: 42 })
      .setProtectedHeader({ alg: "HS256", kid: env.JWT_ACCESS_TOEKN_KID })
      .setIssuer("lerniex-api")
      .setAudience("lerniex-web")
      .setSubject("7cb4b02a-b13e-48aa-a91b-e24f9397ff31")
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode(env.JWT_ACCESS_TOKEN));
    const response = await app.inject({
      method: "GET",
      url: "/api/auth/me",
      headers: { cookie: `${ACCESS_TOKEN_COOKIE_NAME}=${token}` },
    });

    expect(response.statusCode).toBe(500);
    expect(response.json()).toMatchObject({
      success: false,
      message: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
    });
    expect(response.body).not.toContain("Invalid JWT payload");
  });

  it("should preserve the generic forgot-password response for a valid email", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/auth/forgot-password",
      payload: { email: "learner@example.test" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      message:
        "If an account with that email exists, you will receive password reset instructions shortly.",
    });
  });

  it("should return a client error for an unsupported OAuth provider", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/oauth/not-supported",
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({
      success: false,
      message: "Unsupported OAuth provider: not-supported",
      code: "API_ERROR",
    });
  });

  it("should execute valid JavaScript and return the documented response envelope", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/run-code",
      payload: {
        language: "javascript",
        code: "console.log('hello from test')",
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      message: "Code executed successfully",
      data: { stdout: "hello from test" },
    });
  });

  it("should reject unsupported code-runner languages at the HTTP boundary", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/run-code",
      payload: { language: "python", code: "print('not supported')" },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({
      success: false,
      code: "VALIDATION_ERROR",
    });
  });

  it("should allow CORS preflight requests from configured origins", async () => {
    const allowedOrigin = env.ALLOW_ORIGINS[0];
    if (!allowedOrigin) {
      throw new Error("At least one allowed CORS origin is required for this test");
    }

    const response = await app.inject({
      method: "OPTIONS",
      url: "/api/auth/me",
      headers: {
        origin: allowedOrigin,
        "access-control-request-method": "GET",
      },
    });

    expect(response.statusCode).toBe(204);
    expect(response.headers["access-control-allow-origin"]).toBe(allowedOrigin);
    expect(response.headers["access-control-allow-credentials"]).toBe("true");
  });

  it("should not grant CORS access to an unconfigured origin", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/oauth/not-supported",
      headers: { origin: "https://untrusted.example.test" },
    });

    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });
});
