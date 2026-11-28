import { and, eq, gt, isNull } from "drizzle-orm";
import { sessions } from "../../../drizzle/schema";
import { db } from "../../clients/postgres";

export const sessionRepository = {
  async createSession(userId: string, refreshTokenHash: string) {
    return db
      .insert(sessions)
      .values({
        userId,
        refreshTokenHash,
      })
      .returning();
  },

  async findActiveSessionByHash(refreshTokenHash: string) {
    const [session] = await db
      .select({
        id: sessions.id,
        userId: sessions.userId,
        refreshTokenHash: sessions.refreshTokenHash,
        expiresAt: sessions.expiresAt,
        revokedAt: sessions.revokedAt,
      })
      .from(sessions)
      .where(
        and(
          eq(sessions.refreshTokenHash, refreshTokenHash),
          isNull(sessions.revokedAt),
          gt(sessions.expiresAt, new Date()),
        ),
      )
      .limit(1);

    return session ?? null;
  },

  async revokeSessionByHash(refreshTokenHash: string) {
    return db
      .update(sessions)
      .set({ revokedAt: new Date() })
      .where(and(eq(sessions.refreshTokenHash, refreshTokenHash), isNull(sessions.revokedAt)))
      .returning({ id: sessions.id });
  },
};
