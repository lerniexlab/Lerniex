import { defineConfig } from "drizzle-kit";
import { env } from "./src/config/env";
export default defineConfig({
  schema: "./drizzle/index.ts",
  out: "./drizzle/migrate",
  dialect: "postgresql",
  dbCredentials: {
    url: env.DATABASE_URL,
  },
  verbose: true,
  strict: true,
});
