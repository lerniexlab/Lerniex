import { z } from "zod";

const id = z.string().uuid();
const level = z.enum(["beginner", "intermediate", "advanced"]);

export const applicationParamsSchema = z.object({ applicationId: id });
export const problemParamsSchema = z.object({ problemId: id });
export const projectParamsSchema = z.object({ projectId: id });
export const submissionParamsSchema = z.object({ submissionId: id });
export const courseParamsSchema = z.object({ courseId: id });
export const lessonParamsSchema = z.object({ lessonId: id });

export const applicationBodySchema = z.object({
  reason: z.string().trim().min(1, "Please share why you want to teach."),
  experience: z.string().trim().min(1, "Please summarize your experience."),
  portfolioUrl: z.string().trim().url("Enter a valid URL.").optional(),
});

export const applicationReviewSchema = z.object({
  note: z.string().trim().max(500).optional(),
});

export const submissionBodySchema = z.object({
  code: z.string().min(1, "Code cannot be empty."),
  language: z.string().trim().min(1),
  files: z.unknown().optional(),
});

export const submissionReviewSchema = z.object({
  status: z.enum(["queued", "running", "passed", "failed", "error"]).optional(),
  score: z.number().int().min(0).max(100).nullable().optional(),
  feedback: z.string().trim().max(2000).nullable().optional(),
});

export const problemTypeSchema = z.enum([
  "debugging",
  "feature",
  "testing",
  "code_review",
  "project_task",
]);

export const problemBodySchema = z.object({
  title: z.string().trim().min(1, "Problem title is required."),
  description: z.string().trim().min(1, "Problem prompt is required."),
  type: problemTypeSchema,
  difficulty: level,
  starterCode: z.unknown().optional(),
  testConfig: z.unknown().optional(),
});

export const problemUpdateSchema = problemBodySchema.partial();

export const problemsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  type: problemTypeSchema.optional(),
  difficulty: level.optional(),
});

export const projectBodySchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  requirements: z.unknown(),
  level,
});

export const taskBodySchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  position: z.number().int().nonnegative(),
  acceptanceCriteria: z.unknown(),
});

export type ApplicationBodyInput = z.infer<typeof applicationBodySchema>;
export type ApplicationReviewInput = z.infer<typeof applicationReviewSchema>;
export type ProblemBodyInput = z.infer<typeof problemBodySchema>;
export type ProblemUpdateInput = z.infer<typeof problemUpdateSchema>;
export type ProblemsQueryInput = z.infer<typeof problemsQuerySchema>;
export type ProjectBodyInput = z.infer<typeof projectBodySchema>;
export type SubmissionBodyInput = z.infer<typeof submissionBodySchema>;
export type SubmissionReviewInput = z.infer<typeof submissionReviewSchema>;
export type TaskBodyInput = z.infer<typeof taskBodySchema>;
