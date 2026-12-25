import { z } from "zod";

const passwordSchema = z.string().min(8, "Password must be at least 8 characters");
const emailSchema = z.string().trim().email("A valid email address is required");

export const registerSchema = z.object({
  email: emailSchema,
  username: z.string().trim().min(3).max(64),
  name: z.string().trim().min(1).max(100),
  password: passwordSchema,
});

export const registerFormSchema = registerSchema.extend({
  name: z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(100, "Name must be 100 characters or less."),
  username: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_]{3,24}$/, "3–24 letters, numbers, or _."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters."),
  acceptedTerms: z.boolean().refine((value) => value === true, {
    message: "Please accept the Terms and Privacy Policy to continue.",
  }),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export const verifyEmailSchema = z.object({
  userid: z.string().min(32, "User ID is required"),
  token: z.string().trim().min(32, "Verification token is required"),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(1, "Reset token is required"),
  newPassword: passwordSchema,
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: passwordSchema,
});

export const sessionParamsSchema = z.object({
  sessionId: z.string().uuid(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type RegisterFormInput = z.infer<typeof registerFormSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
