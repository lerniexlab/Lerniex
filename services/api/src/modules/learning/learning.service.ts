import type { courses } from "../../../drizzle/schema";
import { ApiError } from "../../utils/api-error";
import { learningRepository } from "./learning.repository";

const formatCourseView = (course: typeof courses.$inferSelect) => ({
  id: course.courseId,
  title: course.title,
  slug: course.slug,
  description: course.description,
  thumbnailUrl: course.thumbnailUrl,
  status: course.status,
  authorId: course.authorId,
  publishedAt: course.publishedAt,
});

export const learningService = {
  async listCourses(search?: string) {
    const rows = await learningRepository.listPublishedCourses(search);
    return rows.map(formatCourseView);
  },

  async course(id: string) {
    const course = await learningRepository.findCourseById(id);
    if (!course || course.status === "archived") {
      throw new ApiError({
        statusCode: 404,
        code: "COURSE_NOT_FOUND",
        message: "Course not found",
      });
    }
    return formatCourseView(course);
  },

  async createCourse(
    userId: string,
    input: { title: string; description?: string; thumbnailUrl?: string | null },
  ) {
    const slug = `${input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}-${Date.now()}`;

    const course = await learningRepository.createCourse({
      authorId: userId,
      title: input.title,
      slug,
      description: input.description,
      thumbnailUrl: input.thumbnailUrl,
    });

    if (!course) {
      throw new ApiError({
        statusCode: 500,
        code: "COURSE_CREATE_FAILED",
        message: "Could not create course. Please try again.",
      });
    }
    return formatCourseView(course);
  },

  async updateCourse(
    userId: string,
    id: string,
    input: { title?: string; description?: string; thumbnailUrl?: string | null },
  ) {
    const existing = await this.course(id);
    if (existing.authorId !== userId) {
      throw new ApiError({
        statusCode: 403,
        code: "FORBIDDEN",
        message: "Only the course owner can update this course",
      });
    }

    const updated = await learningRepository.updateCourse(id, {
      ...input,
      updatedAt: new Date(),
    });

    if (!updated) {
      throw new ApiError({
        statusCode: 404,
        code: "COURSE_NOT_FOUND",
        message: "Course not found",
      });
    }
    return formatCourseView(updated);
  },

  async setCourseStatus(userId: string, id: string, status: "published" | "draft" | "archived") {
    const existing = await this.course(id);
    if (existing.authorId !== userId) {
      throw new ApiError({
        statusCode: 403,
        code: "FORBIDDEN",
        message: "Only the course owner can manage this course",
      });
    }

    const updated = await learningRepository.updateCourse(id, {
      status,
      publishedAt: status === "published" ? new Date() : null,
      updatedAt: new Date(),
    });

    if (!updated) {
      throw new ApiError({
        statusCode: 404,
        code: "COURSE_NOT_FOUND",
        message: "Course not found",
      });
    }
    return formatCourseView(updated);
  },

  async lessons(courseId: string) {
    await this.course(courseId);
    return learningRepository.listPublishedLessons(courseId);
  },

  async createLesson(
    userId: string,
    courseId: string,
    input: {
      title: string;
      description?: string;
      content?: { type: string; body: string };
      position: number;
    },
  ) {
    const existing = await this.course(courseId);
    if (existing.authorId !== userId) {
      throw new ApiError({
        statusCode: 403,
        code: "FORBIDDEN",
        message: "Only the course owner can create lessons",
      });
    }

    const lesson = await learningRepository.createLesson({
      sectionId: courseId,
      title: input.title,
      summary: input.description,
      position: input.position,
      slug: input.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      isPublished: false,
    });

    if (!lesson) {
      throw new ApiError({
        statusCode: 500,
        code: "LESSON_CREATE_FAILED",
        message: "Could not create lesson. Please try again.",
      });
    }
    return lesson;
  },

  async enroll(userId: string, courseId: string) {
    await this.course(courseId);

    const existing = await learningRepository.findEnrollment(userId, courseId);

    if (existing?.status === "active") {
      throw new ApiError({
        statusCode: 409,
        code: "ALREADY_ENROLLED",
        message: "You are already enrolled in this course",
      });
    }

    if (existing) {
      const updated = await learningRepository.reEnroll(existing.id);
      return updated;
    }

    const enrollment = await learningRepository.createEnrollment(userId, courseId);

    if (!enrollment) {
      throw new ApiError({
        statusCode: 500,
        code: "ENROLLMENT_FAILED",
        message: "Could not enroll in the course. Please try again.",
      });
    }
    return enrollment;
  },

  async cancel(userId: string, courseId: string) {
    await this.course(courseId);

    const enrollment = await learningRepository.cancelEnrollment(userId, courseId);

    if (!enrollment) {
      throw new ApiError({
        statusCode: 404,
        code: "ENROLLMENT_NOT_FOUND",
        message: "No active enrollment found for this course",
      });
    }
    return { cancelled: true };
  },

  async myEnrollments(userId: string) {
    return learningRepository.getUserEnrollments(userId);
  },

  async progress(userId: string, lessonId: string, completed = false) {
    const lessonExists = await learningRepository.findLessonById(lessonId);

    if (!lessonExists) {
      throw new ApiError({
        statusCode: 404,
        code: "LESSON_NOT_FOUND",
        message: "Lesson not found",
      });
    }

    const existing = await learningRepository.findProgress(userId, lessonId);

    const values = {
      status: (completed ? "completed" : "in_progress") as "completed" | "in_progress",
      progressPercent: completed ? 100 : 1,
      completedAt: completed ? new Date() : null,
      startedAt: existing?.startedAt ?? new Date(),
      updatedAt: new Date(),
    };

    if (existing) {
      return learningRepository.updateProgress(existing.id, values);
    }

    return learningRepository.createProgress({ userId, lessonId, ...values });
  },
};
