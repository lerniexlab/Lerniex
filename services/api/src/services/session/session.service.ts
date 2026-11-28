import { createHash, randomBytes } from "node:crypto";
import type { ROLE } from "../../types";
import { ApiError } from "../../utils/api-error";
import { jwtService } from "../jwt/jwt.service";
import { sessionRepository } from "./session.repository";

const hashToken = (token: string): string => {
  return createHash("sha256").update(token).digest("hex");
};

export const sessionService = {
  async create(payload: {
    userId: string;
    role: ROLE;
  }): Promise<{ accessToken: string; refreshToken: string }> {
    const accessToken = await jwtService.sign({ sub: payload.userId, role: payload.role });
    const refreshToken = randomBytes(64).toString("hex");
    const refreshTokenHash = hashToken(refreshToken);

    await sessionRepository.createSession(payload.userId, refreshTokenHash);

    return { accessToken, refreshToken };
  },

  async refresh(payload: {
    userId: string;
    role: ROLE;
    refreshToken: string;
  }): Promise<{ accessToken: string; refreshToken: string }> {
    if (!payload.refreshToken) {
      throw ApiError.unauthorized("Unauthorized request");
    }

    const refreshTokenHash = hashToken(payload.refreshToken);
    const session = await sessionRepository.findActiveSessionByHash(refreshTokenHash);

    if (!session) {
      throw ApiError.unauthorized("Unauthorized request");
    }

    // Revoke old session and generate new pair (token rotation)
    await sessionRepository.revokeSessionByHash(refreshTokenHash);
    return this.create({ userId: payload.userId, role: payload.role });
  },

  async revoke(refreshToken: string): Promise<void> {
    if (!refreshToken) {
      throw ApiError.unauthorized("Unauthorized request");
    }

    const refreshTokenHash = hashToken(refreshToken);
    await sessionRepository.revokeSessionByHash(refreshTokenHash);
  },
};
