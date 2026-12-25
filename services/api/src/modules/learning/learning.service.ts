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

  async teacherCourses(userId: string) {
    const rows = await learningRepository.listTeacherCourses(userId);
    return rows.map(formatCourseView);
  },

  async ownedCourse(userId: string, id: string) {
    const course = await learningRepository.findCourseById(id);
    if (!course || course.authorId !== userId) {
      throw new ApiError({
        statusCode: 404,
        code: "COURSE_NOT_FOUND",
        message: "Course not found",
      });
    }
    return formatCourseView(course);
  },

  async teacherLessons(userId: string, courseId: string) {
    await this.ownedCourse(userId, courseId);
    return learningRepository.listTeacherLessons(courseId);
  },

  async allTeacherLessons(userId: string) {
    return learningRepository.listAllTeacherLessons(userId);
  },

  async teacherLesson(userId: string, lessonId: string) {
    const lesson = await learningRepository.findLesson(lessonId);
    if (!lesson) {
      throw new ApiError({
        statusCode: 404,
        code: "LESSON_NOT_FOUND",
        message: "Lesson not found",
      });
    }
    await this.ownedCourse(userId, lesson.sectionId);
    return lesson;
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
    input: {
      title: string;
      description?: string;
      thumbnailUrl?: string | null;
      status?: "draft" | "published";
    },
  ) {
    const slug = `${input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}-${Date.now()}`;

    const initialStatus = input.status ?? "draft";
    const course = await learningRepository.createCourse({
      authorId: userId,
      title: input.title,
      slug,
      description: input.description,
      thumbnailUrl: input.thumbnailUrl,
      status: initialStatus,
      publishedAt: initialStatus === "published" ? new Date() : null,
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
    input: {
      title?: string;
      description?: string;
      thumbnailUrl?: string | null;
      status?: "draft" | "published";
    },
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
      ...(input.status
        ? { publishedAt: input.status === "published" ? new Date() : null }
        : {}),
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

  async lesson(lessonId: string) {
    const lesson = await learningRepository.findPublishedLesson(lessonId);
    if (!lesson || !lesson.isPublished) {
      throw new ApiError({
        statusCode: 404,
        code: "LESSON_NOT_FOUND",
        message: "Lesson not found",
      });
    }
    return lesson;
  },

  async createLesson(
    userId: string,
    courseId: string,
    input: {
      title: string;
      description?: string;
      isPublished?: boolean;
      content?: { type: string; body: string };
      position: number;
    },
  ) {
    await this.ownedCourse(userId, courseId);

    const publishLesson = input.isPublished ?? true;
    const lesson = await learningRepository.createLesson({
      sectionId: courseId,
      title: input.title,
      summary: input.description,
      position: input.position,
      slug: input.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      isPublished: publishLesson,
      publishedAt: publishLesson ? new Date() : null,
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

  async updateLesson(
    userId: string,
    lessonId: string,
    input: { title?: string; description?: string; position?: number; isPublished?: boolean },
  ) {
    await this.teacherLesson(userId, lessonId);
    const updated = await learningRepository.updateLesson(lessonId, {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.position !== undefined ? { position: input.position } : {}),
      ...(input.title
        ? {
            slug: input.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          }
        : {}),
      ...(input.description !== undefined ? { summary: input.description } : {}),
      ...(input.isPublished !== undefined
        ? {
            isPublished: input.isPublished,
            publishedAt: input.isPublished ? new Date() : null,
          }
        : {}),
    });

    if (!updated) {
      throw new ApiError({
        statusCode: 404,
        code: "LESSON_NOT_FOUND",
        message: "Lesson not found",
      });
    }
    return updated;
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

  async myProgress(userId: string) {
    return learningRepository.listUserProgress(userId);
  },

  async teacherStudents(userId: string) {
    return learningRepository.listTeacherStudents(userId);
  },

  async teacherAnalytics(userId: string) {
    return learningRepository.getTeacherAnalytics(userId);
  },
};
