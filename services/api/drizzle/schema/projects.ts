import { integer, jsonb, pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { difficulty } from "./enums";
import { courses } from "./courses";
import { users } from "./users";

export const projects = pgTable("projects", {
  id: uuid("id").defaultRandom().primaryKey(),
  courseId: uuid("course_id").notNull().references(() => courses.courseId, { onDelete: "cascade" }),
  authorId: uuid("author_id").notNull().references(() => users.userId, { onDelete: "cascade" }),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  requirements: jsonb("requirements").notNull(),
  level: difficulty("level").notNull(),
  archivedAt: timestamp("archived_at", { withTimezone: true }),
});

export const projectTasks = pgTable("project_tasks", {
  id: uuid("id").defaultRandom().primaryKey(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  position: integer("position").notNull(),
  acceptanceCriteria: jsonb("acceptance_criteria").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
