import dotenv from "dotenv";
import { defineConfig } from "vitest/config";

dotenv.config({ path: ".env.test" });
process.env.RESEND_API_KEY ??= "test-resend-api-key";
process.env.SMTP2G0_API_KEY ??= "test-smtp2go-api-key";
process.env.EMAIL_FROM ??= "tests@example.test";

export default defineConfig({
  test: {
    include: ["tests/api/**/*.test.ts"],
    environment: "node",
    globals: true,
    testTimeout: 10_000,
    hookTimeout: 10_000,
    env: { NODE_ENV: "test" },
  },
});
