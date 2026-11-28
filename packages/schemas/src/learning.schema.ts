import { z } from "zod";

const id = z.string().uuid();

export const courseParamsSchema = z.object({ courseId: id });
export const lessonParamsSchema = z.object({ lessonId: id });

export const courseBodySchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().optional(),
  thumbnailUrl: z.string().url().nullable().optional(),
});

export const courseUpdateSchema = courseBodySchema.partial();

export const lessonBodySchema = z.object({
  title: z.string().trim().min(1).max(200),
  position: z.number().int().nonnegative(),
  description: z.string().trim().optional(),
  content: z.object({ type: z.string().min(1), body: z.string() }).optional(),
});

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export type CourseBodyInput = z.infer<typeof courseBodySchema>;
export type LessonBodyInput = z.infer<typeof lessonBodySchema>;
export type PaginationQuery = z.infer<typeof paginationQuerySchema>;
