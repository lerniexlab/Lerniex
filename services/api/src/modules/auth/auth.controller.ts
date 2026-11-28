import type {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  VerifyEmailInput,
} from "@lerniex/schemas";
import type { FastifyReply, FastifyRequest } from "fastify";
import {
  ACCESS_TOKEN_COOKIE_NAME,
  REFRESH_TOKEN_COOKIE_NAME,
} from "../../constants/cookie.constants";
import { ApiError } from "../../utils/api-error";
import { authService } from "./auth.service";

export const authController = {
  async register(request: FastifyRequest<{ Body: RegisterInput }>, reply: FastifyReply) {
    await authService.register(request.body);
    return reply.status(201).respond({
      success: true,
      statusCode: 201,
      message: "Account created successfully. Please check your email to verify your account.",
    });
  },

  async login(request: FastifyRequest<{ Body: LoginInput }>, reply: FastifyReply) {
    const session = await authService.login(request.body);
    return reply
      .setSession(session)
      .respond({
        statusCode: 200,
        success: true,
        message: "Logged in successfully. Welcome back!",
      });
  },

  async refresh(request: FastifyRequest, reply: FastifyReply) {
    const refreshTokenCookie = request.cookies[REFRESH_TOKEN_COOKIE_NAME];
    if (!refreshTokenCookie) {
      throw ApiError.unauthorized("Unauthorized request");
    }
    const session = await authService.refresh(refreshTokenCookie);

    return reply
      .setSession(session)
      .respond({ statusCode: 200, success: true, message: "Session refreshed successfully" });
  },

  async me(request: FastifyRequest, reply: FastifyReply) {
    const data = await authService.me(request.user.sub);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "User profile retrieved successfully",
      data,
    });
  },

  async sessions(request: FastifyRequest, reply: FastifyReply) {
    const data = await authService.getSessions(request.user.sub);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Active sessions retrieved successfully",
      data,
    });
  },

  async logout(request: FastifyRequest, reply: FastifyReply) {
    await authService.logout(request.user.sub);
    return reply
      .clearCookie(REFRESH_TOKEN_COOKIE_NAME)
      .clearCookie(ACCESS_TOKEN_COOKIE_NAME)
      .respond({
        statusCode: 200,
        success: true,
        message: "Logged out successfully",
      });
  },

  async logoutAll(request: FastifyRequest, reply: FastifyReply) {
    const count = await authService.logoutAll(request.user.sub);
    return reply
      .clearCookie(REFRESH_TOKEN_COOKIE_NAME)
      .clearCookie(ACCESS_TOKEN_COOKIE_NAME)
      .respond({
        statusCode: 200,
        success: true,
        message: `All ${count} active session${count !== 1 ? "s" : ""} have been revoked`,
        data: { revokedSessions: count },
      });
  },

  async revokeSession(
    request: FastifyRequest<{ Params: { sessionId: string } }>,
    reply: FastifyReply,
  ) {
    await authService.revokeSession(request.user.sub, request.params.sessionId);
    return reply.code(204).send();
  },

  async verifyEmail(request: FastifyRequest<{ Body: VerifyEmailInput }>, reply: FastifyReply) {
    const payload = request.body as { userid?: string; userId?: string; token: string };
    const userId = payload.userId ?? payload.userid ?? "";
    const data = await authService.verifyEmail({ userId, token: payload.token });
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Email verified successfully. Your account is now active.",
      data,
    });
  },

  async forgotPassword(_request: FastifyRequest, reply: FastifyReply) {
    return reply.respond({
      statusCode: 200,
      success: true,
      message:
        "If an account with that email exists, you will receive password reset instructions shortly.",
    });
  },

  async resetPassword(request: FastifyRequest<{ Body: ResetPasswordInput }>, reply: FastifyReply) {
    await authService.resetPassword(request.body.token, request.body.newPassword);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Password has been reset successfully. Please log in with your new password.",
    });
  },

  async changePassword(
    request: FastifyRequest<{ Body: ChangePasswordInput }>,
    reply: FastifyReply,
  ) {
    await authService.changePassword(
      request.user.sub,
      request.body.currentPassword,
      request.body.newPassword,
    );
    return reply.code(204).send();
  },

  async resendVerification(_request: FastifyRequest, reply: FastifyReply) {
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "If an account with that email exists, a verification email will be sent shortly.",
    });
  },
};
