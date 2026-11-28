import { pgEnum } from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", ["student", "admin", "teacher"]);
export const userStatus = pgEnum("user_status", [
  "active",
  "pending_verification",
  "suspended",
  "deleted",
]);
export const courseStatus = pgEnum("course_status", ["draft", "published", "archived"]);
export const enrollmentStatus = pgEnum("enrollment_status", ["active", "completed", "cancelled"]);
export const lessonType = pgEnum("lesson_type", ["article", "video", "resource", "exercise"]);
export const lessonProgressStatus = pgEnum("lesson_progress_status", [
  "not_started",
  "in_progress",
  "completed",
]);
export const problemType = pgEnum("problem_type", [
  "debugging",
  "feature",
  "testing",
  "code_review",
  "project_task",
]);
export const difficulty = pgEnum("difficulty", ["beginner", "intermediate", "advanced"]);
export const submissionStatus = pgEnum("submission_status", [
  "queued",
  "running",
  "passed",
  "failed",
  "error",
]);
export const teacherApplicationStatus = pgEnum("teacher_application_status", [
  "pending",
  "approved",
  "rejected",
]);
