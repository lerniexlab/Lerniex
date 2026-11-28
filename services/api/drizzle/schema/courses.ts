import { pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { courseStatus } from "./enums";
import { users } from "./users";

export const courses = pgTable("courses", {
  courseId: uuid("id").defaultRandom().primaryKey(),
  authorId: uuid("author_id").notNull().references(() => users.userId, { onDelete: "cascade" }),
  title: varchar("title", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 220 }).notNull(),
  description: text("description"),
  thumbnailUrl: text("thumbnail_url"),
  thumbnailAssetId: varchar("thumbnail_asset_id", { length: 255 }),
  status: courseStatus("status").default("draft").notNull(),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
