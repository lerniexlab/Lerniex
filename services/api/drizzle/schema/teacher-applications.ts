import { pgTable, text, uuid } from "drizzle-orm/pg-core";
import { teacherApplicationStatus } from "./enums";
import { users } from "./users";

export const teacherApplications = pgTable("teacher_applications", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.userId, { onDelete: "cascade" }),
  reason: text("reason").notNull(),
  experience: text("experience").notNull(),
  portfolioUrl: text("portfolio_url"),
  status: teacherApplicationStatus("status").default("pending").notNull(),
  reviewNote: text("review_note"),
  reviewedBy: uuid("reviewed_by").references(() => users.userId, { onDelete: "set null" }),
});
