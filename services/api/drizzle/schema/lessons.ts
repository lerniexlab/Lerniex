import { boolean, integer, pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { lessonType } from "./enums";
import { courses } from "./courses";

export const lessons = pgTable("lessons", {
  lessonId: uuid("id").defaultRandom().primaryKey(),
  sectionId: uuid("section_id").notNull().references(() => courses.courseId, { onDelete: "cascade" }),
  title: varchar("title", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 220 }),
  summary: text("summary"),
  type: lessonType("type").default("article").notNull(),
  durationSeconds: integer("duration_seconds"),
  position: integer("position").notNull(),
  isPublished: boolean("is_published").default(false).notNull(),
  publishedAt: timestamp("published_at", { withTimezone: true }),
});
