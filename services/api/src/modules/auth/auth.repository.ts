import { and, eq, gt, isNull, or } from "drizzle-orm";
import { emailVerificationTokens, sessions, users } from "../../../drizzle/schema";
import { db } from "../../clients/postgres";

export const authRepository = {
  async findUserByEmailOrUsername(email: string, username: string) {
    const [existing] = await db
      .select({ id: users.userId, email: users.email, username: users.username })
      .from(users)
      .where(or(eq(users.email, email), eq(users.username, username)))
      .limit(1);
    return existing ?? null;
  },

  async findUserByEmail(email: string) {
    const [user] = await db
      .select()
      .from(users)
      .where(and(eq(users.email, email), isNull(users.deletedAt)))
      .limit(1);
    return user ?? null;
  },

  async findUserById(userId: string) {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.userId, userId))
      .limit(1);
    return user ?? null;
  },

  async createUser(data: {
    userId: string;
    email: string;
    username: string;
    displayName: string;
    password: string;
  }) {
    const [user] = await db
      .insert(users)
      .values(data)
      .returning({ userId: users.userId });
    return user ?? null;
  },

  async createEmailVerificationToken(data: {
    tokenHash: string;
    userId: string;
    expiresAt: Date;
  }) {
    return db.insert(emailVerificationTokens).values(data);
  },

  async findEmailVerificationToken(tokenHash: string) {
    const [record] = await db
      .select()
      .from(emailVerificationTokens)
      .where(eq(emailVerificationTokens.tokenHash, tokenHash))
      .limit(1);
    return record ?? null;
  },

  async markEmailVerified(tokenHash: string, userId: string) {
    return db.transaction(async (tx) => {
      await tx
        .update(emailVerificationTokens)
        .set({ usedAt: new Date() })
        .where(eq(emailVerificationTokens.tokenHash, tokenHash));
      await tx
        .update(users)
        .set({ status: "active", updatedAt: new Date() })
        .where(eq(users.userId, userId));
    });
  },

  async findActiveSessionByTokenHash(tokenHash: string) {
    const [session] = await db
      .select()
      .from(sessions)
      .where(
        and(
          eq(sessions.refreshTokenHash, tokenHash),
          isNull(sessions.revokedAt),
          gt(sessions.expiresAt, new Date()),
        ),
      )
      .limit(1);
    return session ?? null;
  },

  async revokeSessionById(sessionId: string) {
    return db
      .update(sessions)
      .set({ revokedAt: new Date() })
      .where(eq(sessions.id, sessionId));
  },

  async getUserSessions(userId: string) {
    return db
      .select({
        id: sessions.id,
        createdAt: sessions.createdAt,
        expiresAt: sessions.expiresAt,
      })
      .from(sessions)
      .where(
        and(
          eq(sessions.userId, userId),
          isNull(sessions.revokedAt),
          gt(sessions.expiresAt, new Date()),
        ),
      );
  },

  async revokeAllUserSessions(userId: string) {
    const result = await db
      .update(sessions)
      .set({ revokedAt: new Date() })
      .where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt)))
      .returning({ id: sessions.id });
    return result.length;
  },

  async revokeUserSession(userId: string, sessionId: string) {
    const result = await db
      .update(sessions)
      .set({ revokedAt: new Date() })
      .where(
        and(eq(sessions.id, sessionId), eq(sessions.userId, userId), isNull(sessions.revokedAt)),
      )
      .returning({ id: sessions.id });
    return result.length > 0;
  },

  async updateUserPassword(userId: string, passwordHash: string) {
    return db
      .update(users)
      .set({ password: passwordHash, updatedAt: new Date() })
      .where(eq(users.userId, userId));
  },
};
