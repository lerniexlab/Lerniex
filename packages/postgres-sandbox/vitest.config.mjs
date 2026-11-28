import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["tests/**/*.test.ts"],
    globalSetup: ["./tests/vitest-setup.ts"],
    coverage: {
      include: ["src/**/*.ts"],
    },
  },
});
