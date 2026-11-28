import type {
  ApplicationBodyInput,
  ProblemBodyInput,
  ProjectBodyInput,
  SubmissionBodyInput,
  TaskBodyInput,
} from "@lerniex/schemas";
import type { FastifyReply, FastifyRequest } from "fastify";
import { practicalService } from "./practical.service";

export const practicalController = {
  async applyTeacher(
    request: FastifyRequest<{ Body: ApplicationBodyInput }>,
    reply: FastifyReply,
  ) {
    const data = await practicalService.apply(request.user.sub, request.body);
    return reply.respond({
      statusCode: 201,
      success: true,
      message: "Teacher application submitted successfully",
      data,
    });
  },

  async myApplication(request: FastifyRequest, reply: FastifyReply) {
    const data = await practicalService.application(request.user.sub);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Your teacher application retrieved successfully",
      data,
    });
  },

  async approveApplication(
    request: FastifyRequest<{ Params: { applicationId: string } }>,
    reply: FastifyReply,
  ) {
    const data = await practicalService.reviewApplication(
      request.user.sub,
      request.params.applicationId,
      true,
    );
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Teacher application approved successfully",
      data,
    });
  },

  async rejectApplication(
    request: FastifyRequest<{ Params: { applicationId: string } }>,
    reply: FastifyReply,
  ) {
    const data = await practicalService.reviewApplication(
      request.user.sub,
      request.params.applicationId,
      false,
    );
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Teacher application rejected successfully",
      data,
    });
  },

  async createProblem(
    request: FastifyRequest<{ Params: { lessonId: string }; Body: ProblemBodyInput }>,
    reply: FastifyReply,
  ) {
    const data = await practicalService.createProblem(
      request.user.sub,
      request.params.lessonId,
      request.body,
    );
    return reply.respond({
      statusCode: 201,
      success: true,
      message: "Problem created successfully",
      data,
    });
  },

  async getProblem(
    request: FastifyRequest<{ Params: { problemId: string } }>,
    reply: FastifyReply,
  ) {
    const data = await practicalService.getProblem(request.params.problemId);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Problem retrieved successfully",
      data,
    });
  },

  async submitSolution(
    request: FastifyRequest<{ Params: { problemId: string }; Body: SubmissionBodyInput }>,
    reply: FastifyReply,
  ) {
    const data = await practicalService.submit(
      request.user.sub,
      request.params.problemId,
      request.body,
    );
    return reply.respond({
      statusCode: 201,
      success: true,
      message: "Solution submitted successfully",
      data,
    });
  },

  async mySubmissions(
    request: FastifyRequest<{ Querystring: { problemId?: string } }>,
    reply: FastifyReply,
  ) {
    const data = await practicalService.mySubmissions(request.user.sub, request.query.problemId);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Submissions retrieved successfully",
      data,
    });
  },

  async createProject(
    request: FastifyRequest<{ Params: { courseId: string }; Body: ProjectBodyInput }>,
    reply: FastifyReply,
  ) {
    const data = await practicalService.createProject(
      request.user.sub,
      request.params.courseId,
      request.body,
    );
    return reply.respond({
      statusCode: 201,
      success: true,
      message: "Project created successfully",
      data,
    });
  },

  async getProject(
    request: FastifyRequest<{ Params: { projectId: string } }>,
    reply: FastifyReply,
  ) {
    const data = await practicalService.project(request.params.projectId);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Project retrieved successfully",
      data,
    });
  },

  async createTask(
    request: FastifyRequest<{ Params: { projectId: string }; Body: TaskBodyInput }>,
    reply: FastifyReply,
  ) {
    const data = await practicalService.task(request.params.projectId, request.body);
    return reply.respond({
      statusCode: 201,
      success: true,
      message: "Project task created successfully",
      data,
    });
  },

  async listTasks(
    request: FastifyRequest<{ Params: { projectId: string } }>,
    reply: FastifyReply,
  ) {
    const data = await practicalService.tasks(request.params.projectId);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Project tasks retrieved successfully",
      data,
    });
  },
};
