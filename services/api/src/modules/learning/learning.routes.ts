import {
  courseBodySchema,
  courseParamsSchema,
  coursesQuerySchema,
  courseStatusSchema,
  courseUpdateSchema,
  lessonBodySchema,
  lessonParamsSchema,
  lessonProgressSchema,
  lessonUpdateSchema,
} from "@lerniex/schemas";
import type {
  CourseBodyInput,
  CourseStatusInput,
  CoursesQueryInput,
  LessonBodyInput,
  LessonProgressInput,
  LessonUpdateInput,
} from "@lerniex/schemas";
import type { FastifyInstance } from "fastify";
import { learningController } from "./learning.controller";

export async function learningRoutes(fastify: FastifyInstance) {
  fastify.get(
    "/teacher/courses",
    { preHandler: fastify.authenticate({ roles: ["teacher", "admin"] }) },
    learningController.teacherCourses,
  );

  fastify.get<{ Params: { courseId: string } }>(
    "/teacher/courses/:courseId",
    {
      preHandler: fastify.authenticate({ roles: ["teacher", "admin"] }),
      schema: { params: courseParamsSchema },
    },
    learningController.teacherCourse,
  );

  fastify.get<{ Params: { courseId: string } }>(
    "/teacher/courses/:courseId/lessons",
    {
      preHandler: fastify.authenticate({ roles: ["teacher", "admin"] }),
      schema: { params: courseParamsSchema },
    },
    learningController.teacherLessons,
  );

  fastify.get(
    "/teacher/lessons",
    { preHandler: fastify.authenticate({ roles: ["teacher", "admin"] }) },
    learningController.allTeacherLessons,
  );

  fastify.get(
    "/teacher/students",
    { preHandler: fastify.authenticate({ roles: ["teacher", "admin"] }) },
    learningController.teacherStudents,
  );

  fastify.get(
    "/teacher/analytics",
    { preHandler: fastify.authenticate({ roles: ["teacher", "admin"] }) },
    learningController.teacherAnalytics,
  );

  fastify.get<{ Params: { lessonId: string } }>(
    "/teacher/lessons/:lessonId",
    {
      preHandler: fastify.authenticate({ roles: ["teacher", "admin"] }),
      schema: { params: lessonParamsSchema },
    },
    learningController.teacherLesson,
  );

  fastify.patch<{
    Params: { lessonId: string };
    Body: LessonUpdateInput;
  }>(
    "/teacher/lessons/:lessonId",
    {
      preHandler: fastify.authenticate({ roles: ["teacher", "admin"] }),
      schema: { params: lessonParamsSchema, body: lessonUpdateSchema },
    },
    learningController.updateLesson,
  );

  fastify.get<{ Querystring: CoursesQueryInput }>(
    "/courses",
    { schema: { querystring: coursesQuerySchema } },
    learningController.listCourses,
  );

  fastify.get<{ Params: { courseId: string } }>(
    "/courses/:courseId",
    { schema: { params: courseParamsSchema } },
    learningController.getCourse,
  );

  fastify.post<{ Body: CourseBodyInput }>(
    "/courses",
    {
      preHandler: fastify.authenticate({ roles: ["teacher", "admin"] }),
      schema: { body: courseBodySchema },
    },
    learningController.createCourse,
  );

  fastify.patch<{ Params: { courseId: string }; Body: Partial<CourseBodyInput> }>(
    "/courses/:courseId",
    {
      preHandler: fastify.authenticate({ roles: ["teacher", "admin"] }),
      schema: { params: courseParamsSchema, body: courseUpdateSchema },
    },
    learningController.updateCourse,
  );

  fastify.patch<{
    Params: { courseId: string };
    Body: CourseStatusInput;
  }>(
    "/courses/:courseId/status",
    {
      preHandler: fastify.authenticate({ roles: ["teacher", "admin"] }),
      schema: { params: courseParamsSchema, body: courseStatusSchema },
    },
    learningController.setCourseStatus,
  );

  fastify.get<{ Params: { courseId: string } }>(
    "/courses/:courseId/lessons",
    { schema: { params: courseParamsSchema } },
    learningController.listLessons,
  );

  fastify.get<{ Params: { lessonId: string } }>(
    "/lessons/:lessonId",
    { schema: { params: lessonParamsSchema } },
    learningController.getLesson,
  );

  fastify.post<{ Params: { courseId: string }; Body: LessonBodyInput }>(
    "/courses/:courseId/lessons",
    {
      preHandler: fastify.authenticate({ roles: ["teacher", "admin"] }),
      schema: { params: courseParamsSchema, body: lessonBodySchema },
    },
    learningController.createLesson,
  );

  fastify.post<{ Params: { courseId: string } }>(
    "/courses/:courseId/enroll",
    {
      preHandler: fastify.authenticate(),
      schema: { params: courseParamsSchema },
    },
    learningController.enrollCourse,
  );

  fastify.delete<{ Params: { courseId: string } }>(
    "/courses/:courseId/enroll",
    {
      preHandler: fastify.authenticate(),
      schema: { params: courseParamsSchema },
    },
    learningController.cancelEnrollment,
  );

  fastify.get(
    "/enrollments",
    { preHandler: fastify.authenticate() },
    learningController.myEnrollments,
  );

  fastify.get(
    "/progress",
    { preHandler: fastify.authenticate() },
    learningController.myProgress,
  );

  fastify.post<{
    Params: { lessonId: string };
    Body: LessonProgressInput;
  }>(
    "/lessons/:lessonId/progress",
    {
      preHandler: fastify.authenticate(),
      schema: { params: lessonParamsSchema, body: lessonProgressSchema },
    },
    learningController.trackProgress,
  );
}
