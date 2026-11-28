import "dotenv/config";
import { z } from "zod";

const positiveInteger = z.coerce.number().int().positive();

const url = z.string().url();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  HOST: z.string().trim().min(1).default("0.0.0.0"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  APP_URL: url,

  ABSTRACT_API_KEY: z.string().trim().min(1).optional(),

  RESEND_API_KEY: z.string().trim().min(1),
  SMTP2G0_API_KEY: z.string().trim().min(1),
  EMAIL_FROM: z.email().trim().min(1),
  EMAIL_FROM_NAME: z.string().trim().min(1).default("Lerniex"),

  DATABASE_URL: z.string().trim().min(1),
  REDIS_URL: z.string().url().default("redis://localhost:6379"),
  

  AUTH_EMAIL_VERIFICATION_URL: url.default("http://localhost:4000/api/auth/verify-email"),
  AUTH_EMAIL_VERIFICATION_EXPIRES_IN: positiveInteger.default(1800000),

  AUTH_PASSWORD_RESET_URL: url.default("http://localhost:4000/api/auth/reset-password"),
  AUTH_PASSWORD_RESET_EXPIRES_IN: positiveInteger.default(1800000),

  // JWT

  JWT_ACCESS_TOKEN: z.string().trim().min(32),
  JWT_ACCESS_TOEKN_KID: z.string().trim().min(3),

  JWT_OLD_ACCESS_TOKEN: z.string().trim().min(32).optional(),
  JWT_OLD_ACCESS_TOKEN_KID: z.string().trim().min(3).optional(),

  JWT_ACCESS_TOKEN_EXPIRES_IN: z.string().transform((val) => Number(val)),
  JWT_REFRESH_TOKEN_EXPIRES_IN: z.string().transform((val) => Number(val)),

  GOOGLE_CLIENT_ID: z.string().trim().min(1),
  GOOGLE_CLIENT_SECRET: z.string().trim().min(1),
  GOOGLE_REDIRECT_URI: z.string().trim().min(1),

  GITHUB_CLIENT_ID: z.string().trim().min(1),
  GITHUB_CLIENT_SECRET: z.string().trim().min(1),
  GITHUB_REDIRECT_URI: z.string().trim().min(1),

  ALLOW_ORIGINS: z
    .string()
    .default("http://localhost:3000")
    .transform((value) =>
      value
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean),
    )
    .pipe(z.array(url).min(1)),
});

export const env = envSchema.parse(process.env);

export type Env = z.infer<typeof envSchema>;
