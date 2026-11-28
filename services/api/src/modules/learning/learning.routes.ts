import {
  courseBodySchema,
  courseParamsSchema,
  courseUpdateSchema,
  lessonBodySchema,
  lessonParamsSchema,
} from "@lerniex/schemas";
import type { CourseBodyInput, LessonBodyInput } from "@lerniex/schemas";
import type { FastifyInstance } from "fastify";
import { learningController } from "./learning.controller";

export async function learningRoutes(fastify: FastifyInstance) {
  fastify.get<{ Querystring: { search?: string } }>(
    "/courses",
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
    Body: { status: "published" | "draft" | "archived" };
  }>(
    "/courses/:courseId/status",
    {
      preHandler: fastify.authenticate({ roles: ["teacher", "admin"] }),
      schema: { params: courseParamsSchema },
    },
    learningController.setCourseStatus,
  );

  fastify.get<{ Params: { courseId: string } }>(
    "/courses/:courseId/lessons",
    { schema: { params: courseParamsSchema } },
    learningController.listLessons,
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

  fastify.post<{
    Params: { lessonId: string };
    Body: { completed?: boolean };
  }>(
    "/lessons/:lessonId/progress",
    {
      preHandler: fastify.authenticate(),
      schema: { params: lessonParamsSchema },
    },
    learningController.trackProgress,
  );
}
