import { jsonb, pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { difficulty, problemType } from "./enums";
import { lessons } from "./lessons";
import { users } from "./users";

export const problems = pgTable("problems", {
  id: uuid("id").defaultRandom().primaryKey(),
  lessonId: uuid("lesson_id").notNull().references(() => lessons.lessonId, { onDelete: "cascade" }),
  authorId: uuid("author_id").notNull().references(() => users.userId, { onDelete: "cascade" }),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  type: problemType("type").notNull(),
  difficulty: difficulty("difficulty").notNull(),
  starterCode: jsonb("starter_code"),
  testConfig: jsonb("test_config"),
  archivedAt: timestamp("archived_at", { withTimezone: true }),
});
