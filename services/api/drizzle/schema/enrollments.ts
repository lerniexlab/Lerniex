import { pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { enrollmentStatus } from "./enums";
import { courses } from "./courses";
import { users } from "./users";

export const courseEnrollments = pgTable("course_enrollments", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.userId, { onDelete: "cascade" }),
  courseId: uuid("course_id").notNull().references(() => courses.courseId, { onDelete: "cascade" }),
  status: enrollmentStatus("status").default("active").notNull(),
  enrolledAt: timestamp("enrolled_at", { withTimezone: true }).defaultNow().notNull(),
  completedAt: timestamp("completed_at", { withTimezone: true }),
});
