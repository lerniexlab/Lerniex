import type { FastifyCorsOptions } from "@fastify/cors";
import { env } from "./env";

export const corsOptions: FastifyCorsOptions = {
  origin: env.ALLOW_ORIGINS,
  credentials: true,
  methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "X-CSRF-Token"],
  maxAge: 3600,
  preflight: true,
  strictPreflight: true,
};
