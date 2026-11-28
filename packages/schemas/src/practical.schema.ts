import { z } from "zod";

const id = z.string().uuid();
const level = z.enum(["beginner", "intermediate", "advanced"]);

export const applicationParamsSchema = z.object({ applicationId: id });
export const problemParamsSchema = z.object({ problemId: id });
export const projectParamsSchema = z.object({ projectId: id });
export const courseParamsSchema = z.object({ courseId: id });
export const lessonParamsSchema = z.object({ lessonId: id });

export const applicationBodySchema = z.object({
  reason: z.string().trim().min(1),
  experience: z.string().trim().min(1),
  portfolioUrl: z.string().url().optional(),
});

export const submissionBodySchema = z.object({
  code: z.string().min(1),
  language: z.string().trim().min(1),
  files: z.unknown().optional(),
});

export const problemBodySchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  type: z.enum(["debugging", "feature", "testing", "code_review", "project_task"]),
  difficulty: level,
  starterCode: z.unknown().optional(),
  testConfig: z.unknown().optional(),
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
export type ProblemBodyInput = z.infer<typeof problemBodySchema>;
export type ProjectBodyInput = z.infer<typeof projectBodySchema>;
export type SubmissionBodyInput = z.infer<typeof submissionBodySchema>;
export type TaskBodyInput = z.infer<typeof taskBodySchema>;
