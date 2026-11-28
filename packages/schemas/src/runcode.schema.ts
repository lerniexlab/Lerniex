import { z } from "zod";

export const runCodeSchema = z.object({
  language: z.enum(["javascript", "typescript"]),
  code: z.string().min(1, "Code is required"),
});

export type RunCodeInput = z.infer<typeof runCodeSchema>;
