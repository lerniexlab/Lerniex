import { pgTable, primaryKey, uuid } from "drizzle-orm/pg-core";
import { courses } from "./courses";

export const courseCategories = pgTable(
  "course_categories",
  {
    courseId: uuid("course_id").notNull().references(() => courses.courseId, { onDelete: "cascade" }),
    categoryId: uuid("category_id").notNull(),
  },
  (table) => [primaryKey({ columns: [table.courseId, table.categoryId] })],
);
