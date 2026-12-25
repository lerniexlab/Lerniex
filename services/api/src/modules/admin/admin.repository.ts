import { count, desc, eq } from "drizzle-orm";
import { auditLogs, courses, problems, submissions, users } from "../../../drizzle/schema";
import { db } from "../../clients/postgres";

export const adminRepository = {
  async getDashboardCounts() {
    const [[userCount], [courseCount], [submissionCount]] = await Promise.all([
      db.select({ count: count() }).from(users),
      db.select({ count: count() }).from(courses),
      db.select({ count: count() }).from(submissions),
    ]);

    return {
      users: userCount?.count ?? 0,
      courses: courseCount?.count ?? 0,
      submissions: submissionCount?.count ?? 0,
    };
  },

  async listUsers() {
    return db
      .select({
        id: users.userId,
        email: users.email,
        username: users.username,
        displayName: users.displayName,
        role: users.role,
        status: users.status,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt));
  },

  async listCourses() {
    return db
      .select({
        id: courses.courseId,
        courseId: courses.courseId,
        title: courses.title,
        slug: courses.slug,
        description: courses.description,
        thumbnailUrl: courses.thumbnailUrl,
        status: courses.status,
        authorId: courses.authorId,
        authorUsername: users.username,
        publishedAt: courses.publishedAt,
        createdAt: courses.createdAt,
      })
      .from(courses)
      .leftJoin(users, eq(courses.authorId, users.userId))
      .orderBy(desc(courses.updatedAt));
  },

  async setCourseStatus(
    adminId: string,
    courseId: string,
    status: "published" | "draft" | "archived",
  ) {
    const [updated] = await db
      .update(courses)
      .set({
        status,
        publishedAt: status === "published" ? new Date() : null,
        updatedAt: new Date(),
      })
      .where(eq(courses.courseId, courseId))
      .returning();

    if (!updated) {
      return null;
    }

    await db.insert(auditLogs).values({
      actorId: adminId,
      action: `COURSE_STATUS_${status.toUpperCase()}`,
      resourceType: "course",
      resourceId: courseId,
    });

    return {
      id: updated.courseId,
      title: updated.title,
      slug: updated.slug,
      status: updated.status,
      publishedAt: updated.publishedAt,
    };
  },

  async listSubmissions() {
    return db
      .select({
        id: submissions.id,
        problemId: submissions.problemId,
        problemTitle: problems.title,
        userId: submissions.userId,
        username: users.username,
        language: submissions.language,
        status: submissions.status,
        score: submissions.score,
      })
      .from(submissions)
      .leftJoin(problems, eq(submissions.problemId, problems.id))
      .leftJoin(users, eq(submissions.userId, users.userId))
      .orderBy(desc(submissions.id));
  },

  async listAuditLogs() {
    return db
      .select({
        id: auditLogs.id,
        actorId: auditLogs.actorId,
        actorUsername: users.username,
        action: auditLogs.action,
        resourceType: auditLogs.resourceType,
        resourceId: auditLogs.resourceId,
        metadata: auditLogs.metadata,
        createdAt: auditLogs.createdAt,
      })
      .from(auditLogs)
      .leftJoin(users, eq(auditLogs.actorId, users.userId))
      .orderBy(desc(auditLogs.createdAt));
  },
};
