import { pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { userRole, userStatus } from "./enums";

export const users = pgTable("users", {
  userId: uuid("userId").primaryKey(),
  email: varchar("email", { length: 320 }).notNull(),
  username: varchar("username", { length: 64 }).notNull(),
  password: text("password").notNull(),
  displayName: varchar("display_name", { length: 100 }).notNull(),
  avatarUrl: text("avatar_url"),
  role: userRole("role").default("student").notNull(),
  status: userStatus("status").default("pending_verification").notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
