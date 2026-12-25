import {
  applicationBodySchema,
  applicationParamsSchema,
  applicationReviewSchema,
  courseParamsSchema,
  lessonParamsSchema,
  problemBodySchema,
  problemParamsSchema,
  problemUpdateSchema,
  problemsQuerySchema,
  projectBodySchema,
  projectParamsSchema,
  submissionBodySchema,
  submissionParamsSchema,
  submissionReviewSchema,
  taskBodySchema,
} from "@lerniex/schemas";
import type {
  ApplicationBodyInput,
  ApplicationReviewInput,
  ProblemBodyInput,
  ProblemUpdateInput,
  ProblemsQueryInput,
  ProjectBodyInput,
  SubmissionBodyInput,
  SubmissionReviewInput,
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

  fastify.get(
    "/teacher-applications",
    { preHandler: fastify.authenticate({ roles: "admin" }) },
    practicalController.listApplications,
  );

  fastify.get<{ Params: { applicationId: string } }>(
    "/teacher-applications/:applicationId",
    {
      preHandler: fastify.authenticate({ roles: "admin" }),
      schema: { params: applicationParamsSchema },
    },
    practicalController.getApplication,
  );

  fastify.post<{ Params: { applicationId: string }; Body?: ApplicationReviewInput }>(
    "/teacher-applications/:applicationId/approve",
    {
      preHandler: fastify.authenticate({ roles: "admin" }),
      schema: { params: applicationParamsSchema, body: applicationReviewSchema.optional() },
    },
    practicalController.approveApplication,
  );

  fastify.post<{ Params: { applicationId: string }; Body?: ApplicationReviewInput }>(
    "/teacher-applications/:applicationId/reject",
    {
      preHandler: fastify.authenticate({ roles: "admin" }),
      schema: { params: applicationParamsSchema, body: applicationReviewSchema.optional() },
    },
    practicalController.rejectApplication,
  );

  fastify.get<{ Querystring: ProblemsQueryInput }>(
    "/problems",
    { schema: { querystring: problemsQuerySchema } },
    practicalController.listProblems,
  );

  fastify.get(
    "/teacher/problems",
    { preHandler: fastify.authenticate({ roles: ["teacher", "admin"] }) },
    practicalController.teacherProblems,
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

  fastify.patch<{ Params: { problemId: string }; Body: ProblemUpdateInput }>(
    "/problems/:problemId",
    {
      preHandler: fastify.authenticate({ roles: ["teacher", "admin"] }),
      schema: { params: problemParamsSchema, body: problemUpdateSchema },
    },
    practicalController.updateProblem,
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

  fastify.get<{ Params: { submissionId: string } }>(
    "/submissions/:submissionId",
    {
      preHandler: fastify.authenticate(),
      schema: { params: submissionParamsSchema },
    },
    practicalController.getSubmission,
  );

  fastify.get(
    "/teacher/submissions",
    { preHandler: fastify.authenticate({ roles: ["teacher", "admin"] }) },
    practicalController.teacherSubmissions,
  );

  fastify.patch<{ Params: { submissionId: string }; Body: SubmissionReviewInput }>(
    "/submissions/:submissionId",
    {
      preHandler: fastify.authenticate({ roles: ["teacher", "admin"] }),
      schema: { params: submissionParamsSchema, body: submissionReviewSchema },
    },
    practicalController.reviewSubmission,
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
