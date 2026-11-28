import {
  applicationBodySchema,
  applicationParamsSchema,
  courseParamsSchema,
  lessonParamsSchema,
  problemBodySchema,
  problemParamsSchema,
  projectBodySchema,
  projectParamsSchema,
  submissionBodySchema,
  taskBodySchema,
} from "@lerniex/schemas";
import type {
  ApplicationBodyInput,
  ProblemBodyInput,
  ProjectBodyInput,
  SubmissionBodyInput,
  TaskBodyInput,
} from "@lerniex/schemas";
import type { FastifyInstance } from "fastify";
import { practicalController } from "./practical.controller";

export async function practicalRoutes(fastify: FastifyInstance) {
  fastify.post<{ Body: ApplicationBodyInput }>(
    "/teacher-applications",
    {
      preHandler: fastify.authenticate(),
      schema: { body: applicationBodySchema },
    },
    practicalController.applyTeacher,
  );

  fastify.get(
    "/teacher-applications/me",
    { preHandler: fastify.authenticate() },
    practicalController.myApplication,
  );

  fastify.post<{ Params: { applicationId: string } }>(
    "/teacher-applications/:applicationId/approve",
    {
      preHandler: fastify.authenticate({ roles: "admin" }),
      schema: { params: applicationParamsSchema },
    },
    practicalController.approveApplication,
  );

  fastify.post<{ Params: { applicationId: string } }>(
    "/teacher-applications/:applicationId/reject",
    {
      preHandler: fastify.authenticate({ roles: "admin" }),
      schema: { params: applicationParamsSchema },
    },
    practicalController.rejectApplication,
  );

  fastify.post<{ Params: { lessonId: string }; Body: ProblemBodyInput }>(
    "/lessons/:lessonId/problems",
    {
      preHandler: fastify.authenticate({ roles: ["teacher", "admin"] }),
      schema: { params: lessonParamsSchema, body: problemBodySchema },
    },
    practicalController.createProblem,
  );

  fastify.get<{ Params: { problemId: string } }>(
    "/problems/:problemId",
    { schema: { params: problemParamsSchema } },
    practicalController.getProblem,
  );

  fastify.post<{ Params: { problemId: string }; Body: SubmissionBodyInput }>(
    "/problems/:problemId/submissions",
    {
      preHandler: fastify.authenticate(),
      schema: { params: problemParamsSchema, body: submissionBodySchema },
    },
    practicalController.submitSolution,
  );

  fastify.get<{ Querystring: { problemId?: string } }>(
    "/submissions",
    {
      preHandler: fastify.authenticate(),
    },
    practicalController.mySubmissions,
  );

  fastify.post<{ Params: { courseId: string }; Body: ProjectBodyInput }>(
    "/courses/:courseId/projects",
    {
      preHandler: fastify.authenticate({ roles: ["teacher", "admin"] }),
      schema: { params: courseParamsSchema, body: projectBodySchema },
    },
    practicalController.createProject,
  );

  fastify.get<{ Params: { projectId: string } }>(
    "/projects/:projectId",
    { schema: { params: projectParamsSchema } },
    practicalController.getProject,
  );

  fastify.post<{ Params: { projectId: string }; Body: TaskBodyInput }>(
    "/projects/:projectId/tasks",
    {
      preHandler: fastify.authenticate({ roles: ["teacher", "admin"] }),
      schema: { params: projectParamsSchema, body: taskBodySchema },
    },
    practicalController.createTask,
  );

  fastify.get<{ Params: { projectId: string } }>(
    "/projects/:projectId/tasks",
    { schema: { params: projectParamsSchema } },
    practicalController.listTasks,
  );
}
