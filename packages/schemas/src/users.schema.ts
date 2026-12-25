import { z } from "zod";

const userIdSchema = z.object({ userId: z.string().uuid() });

export const updateUserSchema = z.object({
  displayName: z.string().trim().min(1).max(100).optional(),
  username: z.string().trim().min(3).max(64).optional(),
  avatarUrl: z.string().url().nullable().optional(),
});

export const userParamsSchema = userIdSchema;

export const userStatusSchema = z.object({
  status: z.enum(["active", "pending_verification", "suspended", "deleted"]),
});

export const userRolesSchema = z.object({
  roles: z.array(z.enum(["student", "admin", "teacher"])).min(1),
});

export const usersQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UserRolesInput = z.infer<typeof userRolesSchema>;
export type UserStatusInput = z.infer<typeof userStatusSchema>;
export type UsersQueryInput = z.infer<typeof usersQuerySchema>;
