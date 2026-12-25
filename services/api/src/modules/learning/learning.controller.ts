import type {
  CourseBodyInput,
  CourseStatusInput,
  LessonBodyInput,
  LessonProgressInput,
  LessonUpdateInput,
} from "@lerniex/schemas";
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

  async teacherCourses(request: FastifyRequest, reply: FastifyReply) {
    const data = await learningService.teacherCourses(request.user.sub);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Your courses retrieved successfully",
      data,
    });
  },

  async teacherCourse(
    request: FastifyRequest<{ Params: { courseId: string } }>,
    reply: FastifyReply,
  ) {
    const data = await learningService.ownedCourse(request.user.sub, request.params.courseId);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Course retrieved successfully",
      data,
    });
  },

  async teacherLessons(
    request: FastifyRequest<{ Params: { courseId: string } }>,
    reply: FastifyReply,
  ) {
    const data = await learningService.teacherLessons(request.user.sub, request.params.courseId);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Course lessons retrieved successfully",
      data,
    });
  },

  async allTeacherLessons(request: FastifyRequest, reply: FastifyReply) {
    const data = await learningService.allTeacherLessons(request.user.sub);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Your lessons retrieved successfully",
      data,
    });
  },

  async teacherLesson(
    request: FastifyRequest<{ Params: { lessonId: string } }>,
    reply: FastifyReply,
  ) {
    const data = await learningService.teacherLesson(request.user.sub, request.params.lessonId);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Lesson retrieved successfully",
      data,
    });
  },

  async updateLesson(
    request: FastifyRequest<{
      Params: { lessonId: string };
      Body: LessonUpdateInput;
    }>,
    reply: FastifyReply,
  ) {
    const data = await learningService.updateLesson(
      request.user.sub,
      request.params.lessonId,
      request.body,
    );
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Lesson updated successfully",
      data,
    });
  },

  async getCourse(request: FastifyRequest<{ Params: { courseId: string } }>, reply: FastifyReply) {
    const data = await learningService.course(request.params.courseId);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Course retrieved successfully",
      data,
    });
  },

  async createCourse(request: FastifyRequest<{ Body: CourseBodyInput }>, reply: FastifyReply) {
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
      Body: CourseStatusInput;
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
      Body: LessonProgressInput;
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

  async getLesson(
    request: FastifyRequest<{ Params: { lessonId: string } }>,
    reply: FastifyReply,
  ) {
    const data = await learningService.lesson(request.params.lessonId);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Lesson retrieved successfully",
      data,
    });
  },

  async myProgress(request: FastifyRequest, reply: FastifyReply) {
    const data = await learningService.myProgress(request.user.sub);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Progress retrieved successfully",
      data,
    });
  },

  async teacherStudents(request: FastifyRequest, reply: FastifyReply) {
    const data = await learningService.teacherStudents(request.user.sub);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Enrolled students retrieved successfully",
      data,
    });
  },

  async teacherAnalytics(request: FastifyRequest, reply: FastifyReply) {
    const data = await learningService.teacherAnalytics(request.user.sub);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Teacher analytics retrieved successfully",
      data,
    });
  },
};
