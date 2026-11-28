import { integer, jsonb, pgTable, text, uuid, varchar } from "drizzle-orm/pg-core";
import { submissionStatus } from "./enums";
import { problems } from "./problems";
import { users } from "./users";

export const submissions = pgTable("submissions", {
  id: uuid("id").defaultRandom().primaryKey(),
  problemId: uuid("problem_id").notNull().references(() => problems.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.userId, { onDelete: "cascade" }),
  language: varchar("language", { length: 50 }).notNull(),
  code: text("code").notNull(),
  files: jsonb("files"),
  status: submissionStatus("status").default("queued").notNull(),
  score: integer("score"),
  feedback: text("feedback"),
});
