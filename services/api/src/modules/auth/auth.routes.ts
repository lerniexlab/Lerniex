import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  sessionParamsSchema,
  verifyEmailSchema,
} from "@lerniex/schemas";
import type { ChangePasswordInput, LoginInput, RegisterInput, VerifyEmailInput } from "@lerniex/schemas";
import type { FastifyInstance, FastifyRequest } from "fastify";
import { authController } from "./auth.controller";

export async function authRoutes(fastify: FastifyInstance) {
  fastify.post<{
    Body: RegisterInput;
  }>(
    "/register",
    {
      schema: { body: registerSchema },
    },
    authController.register,
  );

  fastify.post(
    "/login",
    {
      schema: { body: loginSchema },
      preHandler: fastify.rateLimit({
        key: (request: FastifyRequest<{ Body: LoginInput }>) => {
          return request.body.email;
        },
        max: 5,
        timeWindow: 200,
      }),
    },
    authController.login,
  );

  fastify.post("/refresh", authController.refresh);

  fastify.post(
    "/verify-email",
    {
      schema: { body: verifyEmailSchema },
      preHandler: fastify.rateLimit({
        key: (request: FastifyRequest<{ Body: VerifyEmailInput }>) => {
          return request.body.userid;
        },
        max: 5,
        timeWindow: 200,
      }),
    },
    authController.verifyEmail,
  );

  fastify.post(
    "/forgot-password",
    {
      schema: { body: forgotPasswordSchema },
    },
    authController.forgotPassword,
  );

  fastify.post(
    "/reset-password",
    { schema: { body: resetPasswordSchema } },
    authController.resetPassword,
  );

  fastify.get(
    "/me",
    {
      onRequest: fastify.authenticate(),
    },
    authController.me,
  );

  fastify.get(
    "/sessions",
    {
      onRequest: fastify.authenticate(),
    },
    authController.sessions,
  );

  fastify.post("/logout", { preHandler: fastify.authenticate() }, authController.logout);
  fastify.post("/logout-all", { onRequest: fastify.authenticate() }, authController.logoutAll);

  fastify.delete<{ Params: { sessionId: string } }>(
    "/sessions/:sessionId",
    { onRequest: fastify.authenticate(), schema: { params: sessionParamsSchema } },
    authController.revokeSession,
  );

  fastify.post<{ Body: ChangePasswordInput }>(
    "/change-password",
    { onRequest: fastify.authenticate(), schema: { body: changePasswordSchema } },
    authController.changePassword,
  );

  fastify.post(
    "/resend-verification",
    { onRequest: fastify.authenticate() },
    authController.resendVerification,
  );
}
