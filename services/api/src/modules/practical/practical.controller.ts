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

  async listApplications(_request: FastifyRequest, reply: FastifyReply) {
    const data = await practicalService.listApplications();
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Teacher applications retrieved successfully",
      data,
    });
  },

  async getApplication(
    request: FastifyRequest<{ Params: { applicationId: string } }>,
    reply: FastifyReply,
  ) {
    const data = await practicalService.getApplication(request.params.applicationId);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Teacher application retrieved successfully",
      data,
    });
  },

  async approveApplication(
    request: FastifyRequest<{
      Params: { applicationId: string };
      Body?: ApplicationReviewInput;
    }>,
    reply: FastifyReply,
  ) {
    const data = await practicalService.reviewApplication(
      request.user.sub,
      request.params.applicationId,
      true,
      request.body?.note,
    );
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Teacher application approved successfully",
      data,
    });
  },

  async rejectApplication(
    request: FastifyRequest<{
      Params: { applicationId: string };
      Body?: ApplicationReviewInput;
    }>,
    reply: FastifyReply,
  ) {
    const data = await practicalService.reviewApplication(
      request.user.sub,
      request.params.applicationId,
      false,
      request.body?.note,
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

  async listProblems(
    request: FastifyRequest<{ Querystring: ProblemsQueryInput }>,
    reply: FastifyReply,
  ) {
    const data = await practicalService.listProblems(request.query);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Problems retrieved successfully",
      data,
    });
  },

  async teacherProblems(request: FastifyRequest, reply: FastifyReply) {
    const data = await practicalService.listTeacherProblems(request.user.sub);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Your problems retrieved successfully",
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

  async updateProblem(
    request: FastifyRequest<{ Params: { problemId: string }; Body: ProblemUpdateInput }>,
    reply: FastifyReply,
  ) {
    const data = await practicalService.updateProblem(
      request.user.sub,
      request.user.role,
      request.params.problemId,
      request.body,
    );
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Problem updated successfully",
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

  async getSubmission(
    request: FastifyRequest<{ Params: { submissionId: string } }>,
    reply: FastifyReply,
  ) {
    const data = await practicalService.getSubmission(
      request.user.sub,
      request.user.role,
      request.params.submissionId,
    );
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Submission retrieved successfully",
      data,
    });
  },

  async teacherSubmissions(request: FastifyRequest, reply: FastifyReply) {
    const data = await practicalService.teacherSubmissions(request.user.sub);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Student submissions retrieved successfully",
      data,
    });
  },

  async reviewSubmission(
    request: FastifyRequest<{ Params: { submissionId: string }; Body: SubmissionReviewInput }>,
    reply: FastifyReply,
  ) {
    const data = await practicalService.reviewSubmission(
      request.user.sub,
      request.user.role,
      request.params.submissionId,
      request.body,
    );
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Submission review saved successfully",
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
