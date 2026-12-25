import { ApiError } from "../../utils/api-error";
import { practicalRepository } from "./practical.repository";

export const practicalService = {
  async apply(
    userId: string,
    input: { reason: string; experience: string; portfolioUrl?: string },
  ) {
    const existing = await practicalRepository.findApplicationByUserId(userId);

    if (existing?.status === "pending") {
      throw new ApiError({
        statusCode: 409,
        code: "APPLICATION_EXISTS",
        message:
          "You already have a pending teacher application. Please wait for it to be reviewed.",
      });
    }

    const application = existing
      ? await practicalRepository.updateApplication(existing.id, { ...input, status: "pending" })
      : await practicalRepository.createApplication({ userId, ...input });

    if (!application) {
      throw new ApiError({
        statusCode: 500,
        code: "APPLICATION_FAILED",
        message: "Could not submit teacher application. Please try again.",
      });
    }
    return application;
  },

  async application(userId: string) {
    return practicalRepository.findApplicationByUserId(userId);
  },

  async listApplications() {
    return practicalRepository.listApplications();
  },

  async getApplication(id: string) {
    const application = await practicalRepository.findApplicationById(id);
    if (!application) {
      throw new ApiError({
        statusCode: 404,
        code: "APPLICATION_NOT_FOUND",
        message: "Teacher application not found",
      });
    }
    return application;
  },

  async reviewApplication(adminId: string, id: string, approved: boolean, note?: string) {
    const application = await practicalRepository.reviewApplication(adminId, id, approved, note);

    if (!application) {
      throw new ApiError({
        statusCode: 404,
        code: "APPLICATION_NOT_FOUND",
        message: "Teacher application not found",
      });
    }

    await practicalRepository.createAuditLog({
      actorId: adminId,
      action: approved ? "TEACHER_APPLICATION_APPROVED" : "TEACHER_APPLICATION_REJECTED",
      resourceType: "teacher_application",
      resourceId: id,
    });

    return application;
  },

  async createProblem(
    userId: string,
    lessonId: string,
    input: {
      title: string;
      description: string;
      type: "debugging" | "feature" | "testing" | "code_review" | "project_task";
      difficulty: "beginner" | "intermediate" | "advanced";
      starterCode?: unknown;
      testConfig?: unknown;
    },
  ) {
    const lessonExists = await practicalRepository.verifyLessonExists(lessonId);

    if (!lessonExists) {
      throw new ApiError({
        statusCode: 404,
        code: "LESSON_NOT_FOUND",
        message: "Lesson not found",
      });
    }

    const problem = await practicalRepository.createProblem({
      authorId: userId,
      lessonId,
      ...input,
    });

    if (!problem) {
      throw new ApiError({
        statusCode: 500,
        code: "PROBLEM_CREATE_FAILED",
        message: "Could not create problem. Please try again.",
      });
    }
    return problem;
  },

  async listProblems(filters: {
    search?: string;
    type?: "debugging" | "feature" | "testing" | "code_review" | "project_task";
    difficulty?: "beginner" | "intermediate" | "advanced";
  }) {
    return practicalRepository.listProblems(filters);
  },

  async listTeacherProblems(authorId: string) {
    return practicalRepository.listProblems({ authorId });
  },

  async updateProblem(
    userId: string,
    role: string,
    id: string,
    input: {
      title?: string;
      description?: string;
      type?: "debugging" | "feature" | "testing" | "code_review" | "project_task";
      difficulty?: "beginner" | "intermediate" | "advanced";
      starterCode?: unknown;
      testConfig?: unknown;
    },
  ) {
    const existing = await this.getProblem(id);
    if (role !== "admin" && existing.authorId !== userId) {
      throw new ApiError({
        statusCode: 403,
        code: "FORBIDDEN",
        message: "Only the problem author can update this problem",
      });
    }

    const updated = await practicalRepository.updateProblem(id, input);
    if (!updated) {
      throw new ApiError({
        statusCode: 404,
        code: "PROBLEM_NOT_FOUND",
        message: "Problem not found",
      });
    }
    return updated;
  },

  async getProblem(id: string) {
    const problem = await practicalRepository.findProblemById(id);

    if (!problem) {
      throw new ApiError({
        statusCode: 404,
        code: "PROBLEM_NOT_FOUND",
        message: "Problem not found",
      });
    }
    return problem;
  },

  async submit(
    userId: string,
    problemId: string,
    input: { code: string; language: string; files?: unknown },
  ) {
    await this.getProblem(problemId);

    const submission = await practicalRepository.createSubmission({
      userId,
      problemId,
      ...input,
    });

    if (!submission) {
      throw new ApiError({
        statusCode: 500,
        code: "SUBMISSION_FAILED",
        message: "Could not submit solution. Please try again.",
      });
    }
    return submission;
  },

  async mySubmissions(userId: string, problemId?: string) {
    return practicalRepository.listUserSubmissions(userId, problemId);
  },

  async getSubmission(userId: string, role: string, submissionId: string) {
    const submission = await practicalRepository.findSubmissionById(submissionId);
    if (!submission) {
      throw new ApiError({
        statusCode: 404,
        code: "SUBMISSION_NOT_FOUND",
        message: "Submission not found",
      });
    }
    if (role !== "admin" && submission.userId !== userId && submission.problemAuthorId !== userId) {
      throw new ApiError({
        statusCode: 403,
        code: "FORBIDDEN",
        message: "You do not have access to inspect this submission",
      });
    }
    return submission;
  },

  async teacherSubmissions(authorId: string) {
    return practicalRepository.listTeacherSubmissions(authorId);
  },

  async reviewSubmission(
    userId: string,
    role: string,
    submissionId: string,
    input: {
      status?: "queued" | "running" | "passed" | "failed" | "error";
      score?: number | null;
      feedback?: string | null;
    },
  ) {
    const existing = await this.getSubmission(userId, role, submissionId);
    if (role !== "admin" && existing.problemAuthorId !== userId) {
      throw new ApiError({
        statusCode: 403,
        code: "FORBIDDEN",
        message: "Only the problem author or an admin can review this submission",
      });
    }
    const updated = await practicalRepository.reviewSubmission(submissionId, input);
    if (!updated) {
      throw new ApiError({
        statusCode: 404,
        code: "SUBMISSION_NOT_FOUND",
        message: "Submission not found",
      });
    }
    return updated;
  },

  async createProject(
    userId: string,
    courseId: string,
    input: {
      title: string;
      description: string;
      requirements: unknown;
      level: "beginner" | "intermediate" | "advanced";
    },
  ) {
    const project = await practicalRepository.createProject({
      authorId: userId,
      courseId,
      ...input,
    });

    if (!project) {
      throw new ApiError({
        statusCode: 500,
        code: "PROJECT_CREATE_FAILED",
        message: "Could not create project. Please try again.",
      });
    }
    return project;
  },

  async project(id: string) {
    const project = await practicalRepository.findProjectById(id);

    if (!project) {
      throw new ApiError({
        statusCode: 404,
        code: "PROJECT_NOT_FOUND",
        message: "Project not found",
      });
    }
    return project;
  },

  async task(
    projectId: string,
    input: { title: string; description: string; position: number; acceptanceCriteria: unknown },
  ) {
    await this.project(projectId);

    const task = await practicalRepository.createTask({
      projectId,
      ...input,
    });

    if (!task) {
      throw new ApiError({
        statusCode: 500,
        code: "TASK_CREATE_FAILED",
        message: "Could not create task. Please try again.",
      });
    }
    return task;
  },

  async tasks(projectId: string) {
    await this.project(projectId);
    return practicalRepository.listTasks(projectId);
  },

  async audit(actorId: string, action: string, resourceType: string, resourceId?: string) {
    await practicalRepository.createAuditLog({ actorId, action, resourceType, resourceId });
  },
};
