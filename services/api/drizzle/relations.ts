import { relations } from "drizzle-orm";
import {
  auditLogs,
  courseEnrollments,
  courses,
  emailVerificationTokens,
  lessonProgress,
  lessons,
  passwordResetTokens,
  problems,
  projectTasks,
  projects,
  sessions,
  submissions,
  teacherApplications,
  users,
} from "./schema";

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  emailVerificationTokens: many(emailVerificationTokens),
  passwordResetTokens: many(passwordResetTokens),
  courses: many(courses),
  enrollments: many(courseEnrollments),
  lessonProgress: many(lessonProgress),
  teacherApplications: many(teacherApplications),
  problems: many(problems),
  submissions: many(submissions),
  projects: many(projects),
  auditLogs: many(auditLogs),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.userId] }),
}));

export const coursesRelations = relations(courses, ({ one, many }) => ({
  author: one(users, { fields: [courses.authorId], references: [users.userId] }),
  enrollments: many(courseEnrollments),
  projects: many(projects),
}));

export const lessonsRelations = relations(lessons, ({ many }) => ({
  progress: many(lessonProgress),
  problems: many(problems),
}));

export const courseEnrollmentsRelations = relations(courseEnrollments, ({ one }) => ({
  user: one(users, { fields: [courseEnrollments.userId], references: [users.userId] }),
  course: one(courses, { fields: [courseEnrollments.courseId], references: [courses.courseId] }),
}));

export const lessonProgressRelations = relations(lessonProgress, ({ one }) => ({
  user: one(users, { fields: [lessonProgress.userId], references: [users.userId] }),
  lesson: one(lessons, { fields: [lessonProgress.lessonId], references: [lessons.lessonId] }),
}));

export const teacherApplicationsRelations = relations(teacherApplications, ({ one }) => ({
  user: one(users, { fields: [teacherApplications.userId], references: [users.userId] }),
  reviewer: one(users, { fields: [teacherApplications.reviewedBy], references: [users.userId] }),
}));

export const problemsRelations = relations(problems, ({ one, many }) => ({
  lesson: one(lessons, { fields: [problems.lessonId], references: [lessons.lessonId] }),
  author: one(users, { fields: [problems.authorId], references: [users.userId] }),
  submissions: many(submissions),
}));

export const submissionsRelations = relations(submissions, ({ one }) => ({
  problem: one(problems, { fields: [submissions.problemId], references: [problems.id] }),
  user: one(users, { fields: [submissions.userId], references: [users.userId] }),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  course: one(courses, { fields: [projects.courseId], references: [courses.courseId] }),
  author: one(users, { fields: [projects.authorId], references: [users.userId] }),
  tasks: many(projectTasks),
}));

export const projectTasksRelations = relations(projectTasks, ({ one }) => ({
  project: one(projects, { fields: [projectTasks.projectId], references: [projects.id] }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  actor: one(users, { fields: [auditLogs.actorId], references: [users.userId] }),
}));
