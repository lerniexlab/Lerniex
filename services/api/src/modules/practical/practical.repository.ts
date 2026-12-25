import { and, asc, desc, eq, ilike, isNull, or } from "drizzle-orm";
import {
  auditLogs,
  courses,
  lessons,
  problems,
  projectTasks,
  projects,
  submissions,
  teacherApplications,
  users,
} from "../../../drizzle/schema";
import { db } from "../../clients/postgres";

export const practicalRepository = {
  async findApplicationByUserId(userId: string) {
    const [application] = await db
      .select()
      .from(teacherApplications)
      .where(eq(teacherApplications.userId, userId))
      .limit(1);
    return application ?? null;
  },

  async listApplications() {
    return db
      .select({
        id: teacherApplications.id,
        userId: teacherApplications.userId,
        reason: teacherApplications.reason,
        experience: teacherApplications.experience,
        portfolioUrl: teacherApplications.portfolioUrl,
        status: teacherApplications.status,
        reviewNote: teacherApplications.reviewNote,
        reviewedBy: teacherApplications.reviewedBy,
        applicantUsername: users.username,
        applicantEmail: users.email,
        applicantDisplayName: users.displayName,
      })
      .from(teacherApplications)
      .innerJoin(users, eq(teacherApplications.userId, users.userId));
  },

  async findApplicationById(id: string) {
    const [application] = await db
      .select({
        id: teacherApplications.id,
        userId: teacherApplications.userId,
        reason: teacherApplications.reason,
        experience: teacherApplications.experience,
        portfolioUrl: teacherApplications.portfolioUrl,
        status: teacherApplications.status,
        reviewNote: teacherApplications.reviewNote,
        reviewedBy: teacherApplications.reviewedBy,
        applicantUsername: users.username,
        applicantEmail: users.email,
        applicantDisplayName: users.displayName,
      })
      .from(teacherApplications)
      .innerJoin(users, eq(teacherApplications.userId, users.userId))
      .where(eq(teacherApplications.id, id))
      .limit(1);
    return application ?? null;
  },

  async updateApplication(
    id: string,
    data: { reason: string; experience: string; portfolioUrl?: string; status: "pending" },
  ) {
    const [application] = await db
      .update(teacherApplications)
      .set(data)
      .where(eq(teacherApplications.id, id))
      .returning();
    return application ?? null;
  },

  async createApplication(data: {
    userId: string;
    reason: string;
    experience: string;
    portfolioUrl?: string;
  }) {
    const [application] = await db.insert(teacherApplications).values(data).returning();
    return application ?? null;
  },

  async reviewApplication(adminId: string, id: string, approved: boolean, note?: string) {
    return db.transaction(async (tx) => {
      const [application] = await tx
        .update(teacherApplications)
        .set({
          status: approved ? "approved" : "rejected",
          reviewNote: note,
          reviewedBy: adminId,
        })
        .where(eq(teacherApplications.id, id))
        .returning();

      if (!application) {
        return null;
      }

      if (approved) {
        await tx
          .update(users)
          .set({ role: "teacher", updatedAt: new Date() })
          .where(eq(users.userId, application.userId));
      }

      return application;
    });
  },

  async verifyLessonExists(lessonId: string) {
    const [lesson] = await db
      .select({ id: lessons.lessonId })
      .from(lessons)
      .where(eq(lessons.lessonId, lessonId))
      .limit(1);
    return Boolean(lesson);
  },

  async createProblem(data: {
    authorId: string;
    lessonId: string;
    title: string;
    description: string;
    type: "debugging" | "feature" | "testing" | "code_review" | "project_task";
    difficulty: "beginner" | "intermediate" | "advanced";
    starterCode?: unknown;
    testConfig?: unknown;
  }) {
    const [problem] = await db.insert(problems).values(data).returning();
    return problem ?? null;
  },

  async listProblems(filters: {
    search?: string;
    type?: "debugging" | "feature" | "testing" | "code_review" | "project_task";
    difficulty?: "beginner" | "intermediate" | "advanced";
    authorId?: string;
  }) {
    return db
      .select({
        id: problems.id,
        lessonId: problems.lessonId,
        authorId: problems.authorId,
        title: problems.title,
        description: problems.description,
        type: problems.type,
        difficulty: problems.difficulty,
        starterCode: problems.starterCode,
        testConfig: problems.testConfig,
        lessonTitle: lessons.title,
        courseTitle: courses.title,
      })
      .from(problems)
      .innerJoin(lessons, eq(problems.lessonId, lessons.lessonId))
      .innerJoin(courses, eq(lessons.sectionId, courses.courseId))
      .where(
        and(
          isNull(problems.archivedAt),
          filters.authorId ? eq(problems.authorId, filters.authorId) : undefined,
          filters.type ? eq(problems.type, filters.type) : undefined,
          filters.difficulty ? eq(problems.difficulty, filters.difficulty) : undefined,
          filters.search
            ? or(
                ilike(problems.title, `%${filters.search}%`),
                ilike(problems.description, `%${filters.search}%`),
              )
            : undefined,
        ),
      );
  },

  async updateProblem(
    id: string,
    data: {
      title?: string;
      description?: string;
      type?: "debugging" | "feature" | "testing" | "code_review" | "project_task";
      difficulty?: "beginner" | "intermediate" | "advanced";
      starterCode?: unknown;
      testConfig?: unknown;
    },
  ) {
    const [updated] = await db
      .update(problems)
      .set(data)
      .where(and(eq(problems.id, id), isNull(problems.archivedAt)))
      .returning();
    return updated ?? null;
  },

  async findProblemById(id: string) {
    const [problem] = await db
      .select({
        id: problems.id,
        lessonId: problems.lessonId,
        authorId: problems.authorId,
        title: problems.title,
        description: problems.description,
        type: problems.type,
        difficulty: problems.difficulty,
        starterCode: problems.starterCode,
        testConfig: problems.testConfig,
        lessonTitle: lessons.title,
        courseTitle: courses.title,
      })
      .from(problems)
      .innerJoin(lessons, eq(problems.lessonId, lessons.lessonId))
      .innerJoin(courses, eq(lessons.sectionId, courses.courseId))
      .where(and(eq(problems.id, id), isNull(problems.archivedAt)))
      .limit(1);
    return problem ?? null;
  },

  async createSubmission(data: {
    userId: string;
    problemId: string;
    code: string;
    language: string;
    files?: unknown;
  }) {
    const [submission] = await db.insert(submissions).values(data).returning({
      id: submissions.id,
      problemId: submissions.problemId,
      language: submissions.language,
      status: submissions.status,
      score: submissions.score,
      feedback: submissions.feedback,
    });
    return submission ?? null;
  },

  async listUserSubmissions(userId: string, problemId?: string) {
    return db
      .select({
        id: submissions.id,
        problemId: submissions.problemId,
        problemTitle: problems.title,
        language: submissions.language,
        code: submissions.code,
        status: submissions.status,
        score: submissions.score,
        feedback: submissions.feedback,
      })
      .from(submissions)
      .innerJoin(problems, eq(submissions.problemId, problems.id))
      .where(
        and(
          eq(submissions.userId, userId),
          problemId ? eq(submissions.problemId, problemId) : undefined,
        ),
      )
      .orderBy(desc(submissions.id));
  },

  async findSubmissionById(id: string) {
    const [submission] = await db
      .select({
        id: submissions.id,
        problemId: submissions.problemId,
        userId: submissions.userId,
        language: submissions.language,
        code: submissions.code,
        status: submissions.status,
        score: submissions.score,
        feedback: submissions.feedback,
        problemTitle: problems.title,
        problemAuthorId: problems.authorId,
        studentUsername: users.username,
      })
      .from(submissions)
      .innerJoin(problems, eq(submissions.problemId, problems.id))
      .innerJoin(users, eq(submissions.userId, users.userId))
      .where(eq(submissions.id, id))
      .limit(1);
    return submission ?? null;
  },

  async listTeacherSubmissions(authorId: string) {
    return db
      .select({
        id: submissions.id,
        problemId: submissions.problemId,
        problemTitle: problems.title,
        userId: submissions.userId,
        studentUsername: users.username,
        language: submissions.language,
        code: submissions.code,
        status: submissions.status,
        score: submissions.score,
        feedback: submissions.feedback,
      })
      .from(submissions)
      .innerJoin(problems, eq(submissions.problemId, problems.id))
      .innerJoin(users, eq(submissions.userId, users.userId))
      .where(eq(problems.authorId, authorId))
      .orderBy(desc(submissions.id));
  },

  async reviewSubmission(
    id: string,
    data: {
      status?: "queued" | "running" | "passed" | "failed" | "error";
      score?: number | null;
      feedback?: string | null;
    },
  ) {
    const [updated] = await db
      .update(submissions)
      .set(data)
      .where(eq(submissions.id, id))
      .returning();
    return updated ?? null;
  },

  async createProject(data: {
    authorId: string;
    courseId: string;
    title: string;
    description: string;
    requirements: unknown;
    level: "beginner" | "intermediate" | "advanced";
  }) {
    const [project] = await db.insert(projects).values(data).returning();
    return project ?? null;
  },

  async findProjectById(id: string) {
    const [project] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, id), isNull(projects.archivedAt)))
      .limit(1);
    return project ?? null;
  },

  async createTask(data: {
    projectId: string;
    title: string;
    description: string;
    position: number;
    acceptanceCriteria: unknown;
  }) {
    const [task] = await db.insert(projectTasks).values(data).returning();
    return task ?? null;
  },

  async listTasks(projectId: string) {
    return db
      .select()
      .from(projectTasks)
      .where(eq(projectTasks.projectId, projectId))
      .orderBy(asc(projectTasks.position));
  },

  async createAuditLog(data: {
    actorId: string;
    action: string;
    resourceType: string;
    resourceId?: string;
  }) {
    return db.insert(auditLogs).values(data);
  },
};
