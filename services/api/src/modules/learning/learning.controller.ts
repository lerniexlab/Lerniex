import type { CourseBodyInput, LessonBodyInput } from "@lerniex/schemas";
import type { FastifyReply, FastifyRequest } from "fastify";
import { learningService } from "./learning.service";

export const learningController = {
  async listCourses(
    request: FastifyRequest<{ Querystring: { search?: string } }>,
    reply: FastifyReply,
  ) {
    const data = await learningService.listCourses(request.query.search);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Courses retrieved successfully",
      data,
    });
  },

  async getCourse(
    request: FastifyRequest<{ Params: { courseId: string } }>,
    reply: FastifyReply,
  ) {
    const data = await learningService.course(request.params.courseId);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Course retrieved successfully",
      data,
    });
  },

  async createCourse(
    request: FastifyRequest<{ Body: CourseBodyInput }>,
    reply: FastifyReply,
  ) {
    const data = await learningService.createCourse(request.user.sub, request.body);
    return reply.respond({
      statusCode: 201,
      success: true,
      message: "Course created successfully",
      data,
    });
  },

  async updateCourse(
    request: FastifyRequest<{ Params: { courseId: string }; Body: Partial<CourseBodyInput> }>,
    reply: FastifyReply,
  ) {
    const data = await learningService.updateCourse(
      request.user.sub,
      request.params.courseId,
      request.body,
    );
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Course updated successfully",
      data,
    });
  },

  async setCourseStatus(
    request: FastifyRequest<{
      Params: { courseId: string };
      Body: { status: "published" | "draft" | "archived" };
    }>,
    reply: FastifyReply,
  ) {
    const data = await learningService.setCourseStatus(
      request.user.sub,
      request.params.courseId,
      request.body.status,
    );
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Course status updated successfully",
      data,
    });
  },

  async listLessons(
    request: FastifyRequest<{ Params: { courseId: string } }>,
    reply: FastifyReply,
  ) {
    const data = await learningService.lessons(request.params.courseId);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Lessons retrieved successfully",
      data,
    });
  },

  async createLesson(
    request: FastifyRequest<{ Params: { courseId: string }; Body: LessonBodyInput }>,
    reply: FastifyReply,
  ) {
    const data = await learningService.createLesson(
      request.user.sub,
      request.params.courseId,
      request.body,
    );
    return reply.respond({
      statusCode: 201,
      success: true,
      message: "Lesson created successfully",
      data,
    });
  },

  async enrollCourse(
    request: FastifyRequest<{ Params: { courseId: string } }>,
    reply: FastifyReply,
  ) {
    const data = await learningService.enroll(request.user.sub, request.params.courseId);
    return reply.respond({
      statusCode: 201,
      success: true,
      message: "Enrolled in course successfully",
      data,
    });
  },

  async cancelEnrollment(
    request: FastifyRequest<{ Params: { courseId: string } }>,
    reply: FastifyReply,
  ) {
    const data = await learningService.cancel(request.user.sub, request.params.courseId);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Course enrollment cancelled",
      data,
    });
  },

  async myEnrollments(request: FastifyRequest, reply: FastifyReply) {
    const data = await learningService.myEnrollments(request.user.sub);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Enrollments retrieved successfully",
      data,
    });
  },

  async trackProgress(
    request: FastifyRequest<{
      Params: { lessonId: string };
      Body: { completed?: boolean };
    }>,
    reply: FastifyReply,
  ) {
    const data = await learningService.progress(
      request.user.sub,
      request.params.lessonId,
      request.body?.completed,
    );
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Lesson progress updated successfully",
      data,
    });
  },
};
