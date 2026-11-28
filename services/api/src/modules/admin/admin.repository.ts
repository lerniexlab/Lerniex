import { count } from "drizzle-orm";
import { auditLogs, courses, submissions, users } from "../../../drizzle/schema";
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
        role: users.role,
        status: users.status,
        createdAt: users.createdAt,
      })
      .from(users);
  },

  async listCourses() {
    return db.select().from(courses);
  },

  async listSubmissions() {
    return db.select().from(submissions);
  },

  async listAuditLogs() {
    return db.select().from(auditLogs);
  },
};
