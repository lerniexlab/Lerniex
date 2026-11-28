import { createHash, randomBytes, randomUUID } from "node:crypto";
import { URL } from "node:url";
import { env } from "../../config/env";
import { emailQueue } from "../../jobs/queues/email.queue";
import { sessionService } from "../../services/session/session.service";
import type { ROLE } from "../../types";
import { ApiError } from "../../utils/api-error";
import { password } from "../../utils/password";
import { authRepository } from "./auth.repository";
import type { LoginInput, RegisterInput } from "@lerniex/schemas";

const hashToken = (token: string): string =>
  createHash("sha256").update(token).digest("hex");

export const authService = {
  async register(input: RegisterInput): Promise<void> {
    const existing = await authRepository.findUserByEmailOrUsername(input.email, input.username);

    if (existing) {
      if (existing.email === input.email && existing.username === input.username) {
        throw ApiError.conflict("An account with this email and username already exists");
      }
      if (existing.email === input.email) {
        throw ApiError.conflict("An account with this email already exists");
      }
      throw ApiError.conflict("This username is already taken. Please choose another.");
    }

    const hashedPassword = await password.hash(input.password);
    const userId = randomUUID();

    const user = await authRepository.createUser({
      userId,
      email: input.email,
      username: input.username,
      displayName: input.name,
      password: hashedPassword,
    });

    if (!user) {
      throw ApiError.internal("Could not create account. Please try again.");
    }

    const token = randomBytes(32).toString("base64url");
    const tokenHash = hashToken(token);

    await authRepository.createEmailVerificationToken({
      tokenHash,
      userId: user.userId,
      expiresAt: new Date(Date.now() + env.AUTH_EMAIL_VERIFICATION_EXPIRES_IN),
    });

    const verificationLink = new URL(env.AUTH_EMAIL_VERIFICATION_URL);
    verificationLink.searchParams.set("userId", user.userId);
    verificationLink.searchParams.set("token", token);

    await emailQueue.add("verify-email", {
      to: input.email,
      type: "verify-email",
      data: {
        verificationLink,
      },
    });
  },

  async login(input: LoginInput): Promise<{ accessToken: string; refreshToken: string }> {
    const user = await authRepository.findUserByEmail(input.email);

    if (!user || !(await password.verify(user.password, input.password))) {
      throw ApiError.unauthorized("Invalid email or password");
    }

    if (user.status === "pending_verification") {
      throw ApiError.forbidden("Please verify your email address to access your account.");
    }

    if (user.status === "deleted") {
      throw ApiError.forbidden(
        "This account is no longer active. Please contact support if you believe this is a mistake.",
      );
    }

    if (user.status === "suspended") {
      throw ApiError.forbidden(
        "Your account has been suspended. Please contact support for assistance.",
      );
    }

    return sessionService.create({ userId: user.userId, role: user.role as ROLE });
  },

  async refresh(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const tokenHash = hashToken(refreshToken);
    const session = await authRepository.findActiveSessionByTokenHash(tokenHash);

    if (!session) {
      throw ApiError.unauthorized("Refresh token is invalid or expired. Please log in again.");
    }

    const user = await authRepository.findUserById(session.userId);
    if (!user) {
      throw ApiError.unauthorized("User associated with this session no longer exists.");
    }

    // Revoke old session (token rotation)
    await authRepository.revokeSessionById(session.id);

    return sessionService.create({ userId: user.userId, role: user.role as ROLE });
  },

  async me(userId: string) {
    const user = await authRepository.findUserById(userId);

    if (!user) {
      throw new ApiError({ statusCode: 404, code: "USER_NOT_FOUND", message: "User not found" });
    }

    return {
      id: user.userId,
      username: user.username,
      email: user.email,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      role: user.role,
      status: user.status,
      createdAt: user.createdAt,
    };
  },

  async getSessions(userId: string) {
    return authRepository.getUserSessions(userId);
  },

  async logout(userId: string): Promise<void> {
    await authRepository.revokeAllUserSessions(userId);
  },

  async logoutAll(userId: string): Promise<number> {
    return authRepository.revokeAllUserSessions(userId);
  },

  async revokeSession(userId: string, sessionId: string): Promise<void> {
    const revoked = await authRepository.revokeUserSession(userId, sessionId);
    if (!revoked) {
      throw new ApiError({
        statusCode: 404,
        code: "SESSION_NOT_FOUND",
        message: "Session not found or has already been revoked",
      });
    }
  },

  async verifyEmail(body: { userId: string; token: string }): Promise<{ verified: boolean }> {
    const tokenHash = hashToken(body.token);
    const record = await authRepository.findEmailVerificationToken(tokenHash);

    if (!record) {
      throw new ApiError({
        statusCode: 400,
        code: "INVALID_VERIFICATION_TOKEN",
        message: "Verification token is invalid or has expired. Please request a new one.",
      });
    }

    if (record.usedAt) {
      throw new ApiError({
        statusCode: 400,
        code: "VERIFICATION_TOKEN_USED",
        message: "This verification token has already been used. Please request a new one.",
      });
    }

    if (record.expiresAt < new Date()) {
      throw new ApiError({
        statusCode: 400,
        code: "VERIFICATION_TOKEN_EXPIRED",
        message: "Verification token has expired. Please request a new one.",
      });
    }

    const targetUserId = record.userId;
    if (!targetUserId) {
      throw new ApiError({
        statusCode: 400,
        code: "INVALID_VERIFICATION_TOKEN",
        message: "Verification token is not linked to any user.",
      });
    }

    await authRepository.markEmailVerified(record.tokenHash, targetUserId);
    return { verified: true };
  },

  async resetPassword(_token: string, _newPassword: string): Promise<void> {
    throw new ApiError({
      statusCode: 400,
      code: "INVALID_RESET_TOKEN",
      message: "Password reset token is invalid or has expired. Please request a new reset link.",
    });
  },

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await authRepository.findUserById(userId);

    if (!user || !(await password.verify(user.password, currentPassword))) {
      throw new ApiError({
        statusCode: 400,
        code: "INVALID_PASSWORD",
        message: "Current password is incorrect",
      });
    }

    const hashedPassword = await password.hash(newPassword);
    await authRepository.updateUserPassword(userId, hashedPassword);

    // Revoke all active sessions so user must log in with new password
    await authRepository.revokeAllUserSessions(userId);
  },
};
