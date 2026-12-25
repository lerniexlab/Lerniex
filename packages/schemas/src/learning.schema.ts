import { z } from "zod";

const id = z.string().uuid();

export const courseParamsSchema = z.object({ courseId: id });
export const lessonParamsSchema = z.object({ lessonId: id });

const thumbnailUrlSchema = z
  .string()
  .trim()
  .max(500_000, "Thumbnail image is too large (max ~350 KB).")
  .refine(
    (value) =>
      /^https?:\/\/\S+$/i.test(value) ||
      /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(value),
    "Enter a valid http(s) image URL or upload a PNG/JPG/WebP/GIF image.",
  );

export const courseBodySchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().optional(),
  thumbnailUrl: thumbnailUrlSchema.nullable().optional(),
  status: z.enum(["draft", "published"]).optional(),
});

export const courseUpdateSchema = courseBodySchema.partial();

export const courseStatusSchema = z.object({
  status: z.enum(["published", "draft", "archived"]),
});

export const coursesQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
});

export const lessonBodySchema = z.object({
  title: z.string().trim().min(1).max(200),
  position: z.number().int().nonnegative(),
  description: z.string().trim().optional(),
  isPublished: z.boolean().optional(),
  content: z.object({ type: z.string().min(1), body: z.string() }).optional(),
});

export const lessonUpdateSchema = lessonBodySchema
  .pick({ title: true, description: true, position: true, isPublished: true })
  .partial();

export const lessonProgressSchema = z.object({
  completed: z.boolean().default(false),
});

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export type CourseBodyInput = z.infer<typeof courseBodySchema>;
export type CourseStatusInput = z.infer<typeof courseStatusSchema>;
export type CoursesQueryInput = z.infer<typeof coursesQuerySchema>;
export type LessonBodyInput = z.infer<typeof lessonBodySchema>;
export type LessonUpdateInput = z.infer<typeof lessonUpdateSchema>;
export type LessonProgressInput = z.infer<typeof lessonProgressSchema>;
export type PaginationQuery = z.infer<typeof paginationQuerySchema>;
