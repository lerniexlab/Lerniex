import { and, asc, eq, ilike } from "drizzle-orm";
import {
  courseEnrollments,
  courses,
  lessonProgress,
  lessons,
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

  async findCourseById(courseId: string) {
    const [course] = await db
      .select()
      .from(courses)
      .where(eq(courses.courseId, courseId))
      .limit(1);
    return course ?? null;
  },

  async createCourse(data: {
    authorId: string;
    title: string;
    slug: string;
    description?: string;
    thumbnailUrl?: string | null;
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

  async createLesson(data: {
    sectionId: string;
    title: string;
    summary?: string;
    position: number;
    slug: string;
    isPublished: boolean;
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
      })
      .from(courseEnrollments)
      .innerJoin(courses, eq(courseEnrollments.courseId, courses.courseId))
      .where(eq(courseEnrollments.userId, userId));
  },

  async findProgress(userId: string, lessonId: string) {
    const [progress] = await db
      .select()
      .from(lessonProgress)
      .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonId)))
      .limit(1);
    return progress ?? null;
  },

  async updateProgress(id: string, values: {
    status: "completed" | "in_progress";
    progressPercent: number;
    completedAt: Date | null;
    startedAt: Date;
    updatedAt: Date;
  }) {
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
