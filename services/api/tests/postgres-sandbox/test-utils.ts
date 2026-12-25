import { createPostgresSandbox } from "../../src/services/postgres-sandbox/sandbox";

export const isDatabaseAvailable = true;

export const createTestSandbox = () => {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set by Testcontainers global setup");
  }

  return createPostgresSandbox({
    connectionString,
    pool: {
      min: 1,
      max: 5,
    },
    schema: {
      prefix: "test_sandbox_",
    },
    limits: {
      statementTimeoutMs: 2000,
      maxRows: 50,
      maxResultBytes: 1024 * 1024,
      maxQueryLength: 5000,
    },
    session: {
      ttlMs: 30000,
      idleTimeoutMs: 10000,
    },
    security: {
      executionRole: "sandbox_restricted",
    },
  });
};
