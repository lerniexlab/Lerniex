import { integer, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { lessonProgressStatus } from "./enums";
import { lessons } from "./lessons";
import { users } from "./users";

export const lessonProgress = pgTable("lesson_progress", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.userId, { onDelete: "cascade" }),
  lessonId: uuid("lesson_id").notNull().references(() => lessons.lessonId, { onDelete: "cascade" }),
  status: lessonProgressStatus("status").default("not_started").notNull(),
  progressPercent: integer("progress_percent").default(0).notNull(),
  lastPositionSeconds: integer("last_position_seconds").default(0).notNull(),
  startedAt: timestamp("started_at", { withTimezone: true }),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
