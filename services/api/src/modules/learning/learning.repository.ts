import { and, asc, count, desc, eq, ilike, ne } from "drizzle-orm";
import {
  courseEnrollments,
  courses,
  lessonProgress,
  lessons,
  problems,
  submissions,
  users,
} from "../../../drizzle/schema";
import { db } from "../../clients/postgres";

export const learningRepository = {
  async listPublishedCourses(search?: string) {
    return db
      .select()
      .from(courses)
      .where(
        and(
          eq(courses.status, "published"),
          search ? ilike(courses.title, `%${search}%`) : undefined,
        ),
      )
      .orderBy(asc(courses.title));
  },

  async listTeacherCourses(authorId: string) {
    return db
      .select()
      .from(courses)
      .where(eq(courses.authorId, authorId))
      .orderBy(asc(courses.updatedAt));
  },

  async findCourseById(courseId: string) {
    const [course] = await db.select().from(courses).where(eq(courses.courseId, courseId)).limit(1);
    return course ?? null;
  },

  async createCourse(data: {
    authorId: string;
    title: string;
    slug: string;
    description?: string;
    thumbnailUrl?: string | null;
    status?: "draft" | "published";
    publishedAt?: Date | null;
  }) {
    const [course] = await db.insert(courses).values(data).returning();
    return course ?? null;
  },

  async updateCourse(
    courseId: string,
    data: {
      title?: string;
      description?: string;
      thumbnailUrl?: string | null;
      status?: "published" | "draft" | "archived";
      publishedAt?: Date | null;
      updatedAt: Date;
    },
  ) {
    const [updated] = await db
      .update(courses)
      .set(data)
      .where(eq(courses.courseId, courseId))
      .returning();
    return updated ?? null;
  },

  async listPublishedLessons(courseId: string) {
    return db
      .select({
        id: lessons.lessonId,
        lessonId: lessons.lessonId,
        sectionId: lessons.sectionId,
        title: lessons.title,
        summary: lessons.summary,
        type: lessons.type,
        position: lessons.position,
        isPublished: lessons.isPublished,
      })
      .from(lessons)
      .where(and(eq(lessons.sectionId, courseId), eq(lessons.isPublished, true)))
      .orderBy(asc(lessons.position));
  },

  async findPublishedLesson(lessonId: string) {
    const [row] = await db
      .select({
        id: lessons.lessonId,
        lessonId: lessons.lessonId,
        sectionId: lessons.sectionId,
        title: lessons.title,
        summary: lessons.summary,
        type: lessons.type,
        position: lessons.position,
        isPublished: lessons.isPublished,
        courseTitle: courses.title,
        courseStatus: courses.status,
      })
      .from(lessons)
      .innerJoin(courses, eq(courses.courseId, lessons.sectionId))
      .where(and(eq(lessons.lessonId, lessonId), ne(courses.status, "archived")))
      .limit(1);
    return row ?? null;
  },

  async listTeacherLessons(courseId: string) {
    return db
      .select()
      .from(lessons)
      .where(eq(lessons.sectionId, courseId))
      .orderBy(asc(lessons.position));
  },

  async listAllTeacherLessons(authorId: string) {
    return db
      .select({
        lessonId: lessons.lessonId,
        sectionId: lessons.sectionId,
        title: lessons.title,
        summary: lessons.summary,
        type: lessons.type,
        position: lessons.position,
        isPublished: lessons.isPublished,
        courseTitle: courses.title,
      })
      .from(lessons)
      .innerJoin(courses, eq(courses.courseId, lessons.sectionId))
      .where(eq(courses.authorId, authorId))
      .orderBy(asc(courses.title), asc(lessons.position));
  },

  async createLesson(data: {
    sectionId: string;
    title: string;
    summary?: string;
    position: number;
    slug: string;
    isPublished: boolean;
    publishedAt?: Date | null;
  }) {
    const [lesson] = await db.insert(lessons).values(data).returning();
    return lesson ?? null;
  },

  async findLessonById(lessonId: string) {
    const [lesson] = await db
      .select({ id: lessons.lessonId })
      .from(lessons)
      .where(eq(lessons.lessonId, lessonId))
      .limit(1);
    return lesson ?? null;
  },

  async findLesson(lessonId: string) {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.lessonId, lessonId)).limit(1);
    return lesson ?? null;
  },

  async updateLesson(
    lessonId: string,
    data: {
      title?: string;
      slug?: string;
      summary?: string;
      position?: number;
      isPublished?: boolean;
      publishedAt?: Date | null;
    },
  ) {
    const [updated] = await db
      .update(lessons)
      .set(data)
      .where(eq(lessons.lessonId, lessonId))
      .returning();
    return updated ?? null;
  },

  async findEnrollment(userId: string, courseId: string) {
    const [enrollment] = await db
      .select()
      .from(courseEnrollments)
      .where(and(eq(courseEnrollments.userId, userId), eq(courseEnrollments.courseId, courseId)))
      .limit(1);
    return enrollment ?? null;
  },

  async reEnroll(id: string) {
    const [updated] = await db
      .update(courseEnrollments)
      .set({ status: "active", enrolledAt: new Date() })
      .where(eq(courseEnrollments.id, id))
      .returning();
    return updated ?? null;
  },

  async createEnrollment(userId: string, courseId: string) {
    const [enrollment] = await db
      .insert(courseEnrollments)
      .values({ userId, courseId })
      .returning();
    return enrollment ?? null;
  },

  async cancelEnrollment(userId: string, courseId: string) {
    const [enrollment] = await db
      .update(courseEnrollments)
      .set({ status: "cancelled" })
      .where(
        and(
          eq(courseEnrollments.userId, userId),
          eq(courseEnrollments.courseId, courseId),
          eq(courseEnrollments.status, "active"),
        ),
      )
      .returning();
    return enrollment ?? null;
  },

  async getUserEnrollments(userId: string) {
    return db
      .select({
        id: courseEnrollments.id,
        courseId: courseEnrollments.courseId,
        status: courseEnrollments.status,
        enrolledAt: courseEnrollments.enrolledAt,
        title: courses.title,
        description: courses.description,
        slug: courses.slug,
        thumbnailUrl: courses.thumbnailUrl,
      })
      .from(courseEnrollments)
      .innerJoin(courses, eq(courseEnrollments.courseId, courses.courseId))
      .where(and(eq(courseEnrollments.userId, userId), ne(courseEnrollments.status, "cancelled")));
  },

  async listUserProgress(userId: string) {
    return db
      .select({
        id: lessonProgress.id,
        lessonId: lessonProgress.lessonId,
        status: lessonProgress.status,
        progressPercent: lessonProgress.progressPercent,
        completedAt: lessonProgress.completedAt,
        updatedAt: lessonProgress.updatedAt,
        lessonTitle: lessons.title,
        courseId: courses.courseId,
        courseTitle: courses.title,
      })
      .from(lessonProgress)
      .innerJoin(lessons, eq(lessonProgress.lessonId, lessons.lessonId))
      .innerJoin(courses, eq(lessons.sectionId, courses.courseId))
      .where(eq(lessonProgress.userId, userId))
      .orderBy(desc(lessonProgress.updatedAt));
  },

  async listTeacherStudents(authorId: string) {
    return db
      .select({
        enrollmentId: courseEnrollments.id,
        userId: users.userId,
        username: users.username,
        displayName: users.displayName,
        courseId: courses.courseId,
        courseTitle: courses.title,
        status: courseEnrollments.status,
        enrolledAt: courseEnrollments.enrolledAt,
      })
      .from(courseEnrollments)
      .innerJoin(courses, eq(courseEnrollments.courseId, courses.courseId))
      .innerJoin(users, eq(courseEnrollments.userId, users.userId))
      .where(and(eq(courses.authorId, authorId), ne(courseEnrollments.status, "cancelled")))
      .orderBy(desc(courseEnrollments.enrolledAt));
  },

  async getTeacherAnalytics(authorId: string) {
    const teacherCourses = await this.listTeacherCourses(authorId);
    const enrollmentRows = await db
      .select({
        courseId: courseEnrollments.courseId,
        learners: count(),
      })
      .from(courseEnrollments)
      .innerJoin(courses, eq(courseEnrollments.courseId, courses.courseId))
      .where(and(eq(courses.authorId, authorId), ne(courseEnrollments.status, "cancelled")))
      .groupBy(courseEnrollments.courseId);

    const lessonRows = await db
      .select({
        courseId: lessons.sectionId,
        totalLessons: count(),
      })
      .from(lessons)
      .innerJoin(courses, eq(lessons.sectionId, courses.courseId))
      .where(eq(courses.authorId, authorId))
      .groupBy(lessons.sectionId);

    const completedRows = await db
      .select({
        courseId: lessons.sectionId,
        completedCount: count(),
      })
      .from(lessonProgress)
      .innerJoin(lessons, eq(lessonProgress.lessonId, lessons.lessonId))
      .innerJoin(courses, eq(lessons.sectionId, courses.courseId))
      .where(and(eq(courses.authorId, authorId), eq(lessonProgress.status, "completed")))
      .groupBy(lessons.sectionId);

    const [totalSubsRow] = await db
      .select({ count: count() })
      .from(submissions)
      .innerJoin(problems, eq(submissions.problemId, problems.id))
      .where(eq(problems.authorId, authorId));

    const [passedSubsRow] = await db
      .select({ count: count() })
      .from(submissions)
      .innerJoin(problems, eq(submissions.problemId, problems.id))
      .where(and(eq(problems.authorId, authorId), eq(submissions.status, "passed")));

    const learnersByCourse = new Map(enrollmentRows.map((r) => [r.courseId, Number(r.learners)]));
    const lessonsByCourse = new Map(lessonRows.map((r) => [r.courseId, Number(r.totalLessons)]));
    const completedByCourse = new Map(
      completedRows.map((r) => [r.courseId, Number(r.completedCount)]),
    );

    const courseMetrics = teacherCourses.map((c) => {
      const learners = learnersByCourse.get(c.courseId) ?? 0;
      const totalLessons = lessonsByCourse.get(c.courseId) ?? 0;
      const completed = completedByCourse.get(c.courseId) ?? 0;
      const possible = learners * totalLessons;
      const completion = possible > 0 ? Math.min(100, Math.round((completed / possible) * 100)) : 0;
      return {
        courseId: c.courseId,
        title: c.title,
        activeLearners: learners,
        totalLessons,
        completion,
      };
    });

    const totalSubmissions = Number(totalSubsRow?.count ?? 0);
    const passedSubmissions = Number(passedSubsRow?.count ?? 0);

    return {
      activeLearners: courseMetrics.reduce((sum, m) => sum + m.activeLearners, 0),
      avgCompletion:
        courseMetrics.length > 0
          ? Math.round(
              courseMetrics.reduce((sum, m) => sum + m.completion, 0) / courseMetrics.length,
            )
          : 0,
      sandboxPassRate:
        totalSubmissions > 0 ? Math.round((passedSubmissions / totalSubmissions) * 100) : 0,
      totalSubmissions,
      courses: courseMetrics,
    };
  },

  async findProgress(userId: string, lessonId: string) {
    const [progress] = await db
      .select()
      .from(lessonProgress)
      .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonId)))
      .limit(1);
    return progress ?? null;
  },

  async updateProgress(
    id: string,
    values: {
      status: "completed" | "in_progress";
      progressPercent: number;
      completedAt: Date | null;
      startedAt: Date;
      updatedAt: Date;
    },
  ) {
    const [updated] = await db
      .update(lessonProgress)
      .set(values)
      .where(eq(lessonProgress.id, id))
      .returning();
    return updated ?? null;
  },

  async createProgress(values: {
    userId: string;
    lessonId: string;
    status: "completed" | "in_progress";
    progressPercent: number;
    completedAt: Date | null;
    startedAt: Date;
    updatedAt: Date;
  }) {
    const [created] = await db.insert(lessonProgress).values(values).returning();
    return created ?? null;
  },
};
