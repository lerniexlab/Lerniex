import { loginSchema, type LoginInput } from "@lerniex/schemas";

export function validateLoginInput(value: unknown): LoginInput {
  return loginSchema.parse(value);
}
