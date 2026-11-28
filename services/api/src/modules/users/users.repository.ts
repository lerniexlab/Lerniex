import { eq, ilike, or } from "drizzle-orm";
import { users } from "../../../drizzle/schema";
import { db } from "../../clients/postgres";

export const usersRepository = {
  async findById(userId: string) {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.userId, userId))
      .limit(1);
    return user ?? null;
  },

  async findByUsername(username: string) {
    const [user] = await db
      .select({ id: users.userId })
      .from(users)
      .where(eq(users.username, username))
      .limit(1);
    return user ?? null;
  },

  async updateUser(
    userId: string,
    data: { displayName?: string; username?: string; avatarUrl?: string | null },
  ) {
    const [user] = await db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.userId, userId))
      .returning();
    return user ?? null;
  },

  async softDeleteUser(userId: string) {
    await db
      .update(users)
      .set({ status: "deleted", deletedAt: new Date(), updatedAt: new Date() })
      .where(eq(users.userId, userId));
    return { deleted: true };
  },

  async listUsers(search?: string) {
    return db
      .select()
      .from(users)
      .where(
        search
          ? or(ilike(users.email, `%${search}%`), ilike(users.username, `%${search}%`))
          : undefined,
      );
  },

  async updateUserStatus(userId: string, status: (typeof users.$inferSelect)["status"]) {
    const [user] = await db
      .update(users)
      .set({ status, updatedAt: new Date() })
      .where(eq(users.userId, userId))
      .returning();
    return user ?? null;
  },

  async updateUserRole(userId: string, role: "student" | "teacher" | "admin") {
    const [user] = await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.userId, userId))
      .returning();
    return user ?? null;
  },
};
