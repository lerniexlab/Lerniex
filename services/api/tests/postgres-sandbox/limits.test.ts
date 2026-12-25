import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PostgresSandboxError } from "../../src/services/postgres-sandbox/errors/sandbox-error";
import type { PostgresSandbox } from "../../src/services/postgres-sandbox/sandbox";
import { createTestSandbox, isDatabaseAvailable } from "./test-utils";

const describeIf = isDatabaseAvailable ? describe : describe.skip;

describeIf("Limits and Timeouts", () => {
  let sandbox: PostgresSandbox;

  beforeAll(() => {
    sandbox = createTestSandbox();
  });

  afterAll(async () => {
    if (sandbox) {
      await sandbox.close();
    }
  });

  it("should enforce statement timeout", async () => {
    const session = await sandbox.createSession();

    try {
      // sleep for 3 seconds, but timeout is 2 seconds
      await expect(session.query("SELECT pg_sleep(3)")).rejects.toThrow(PostgresSandboxError);
    } finally {
      await session.destroy();
    }
  });

  it("should enforce max rows limit", async () => {
    const session = await sandbox.createSession();

    try {
      await session.query(`
                CREATE TABLE numbers (val INT);
                INSERT INTO numbers (val) SELECT * FROM generate_series(1, 100);
            `);

      // config.limits.maxRows = 50 in our test setup
      await expect(session.query("SELECT * FROM numbers")).rejects.toThrow("Result limit exceeded");
    } finally {
      await session.destroy();
    }
  });

  it("should enforce max query length limit", async () => {
    const session = await sandbox.createSession();

    try {
      // config.limits.maxQueryLength = 5000 in our test setup
      const longQuery = `SELECT ${"1".repeat(6000)}`;
      await expect(session.query(longQuery)).rejects.toThrow("Query length exceeded");
    } finally {
      await session.destroy();
    }
  });

  it("should catch infinite recursive CTEs via statement timeout", async () => {
    const session = await sandbox.createSession();

    try {
      // This CTE will run forever if not stopped
      const infiniteQuery = `
				WITH RECURSIVE t(n) AS (
					SELECT 1
				UNION ALL
					SELECT n+1 FROM t
				)
				SELECT * FROM t;
			`;
      await expect(session.query(infiniteQuery)).rejects.toThrow(PostgresSandboxError);
    } finally {
      await session.destroy();
    }
  });

  it("should enforce large result byte limits to prevent OOM", async () => {
    const session = await sandbox.createSession();

    try {
      await session.execute(`
				CREATE TABLE large_data (payload TEXT);
			`);

      // Insert a 2MB string. maxResultBytes is set to 1MB in test-utils.ts
      const hugeString = "A".repeat(2 * 1024 * 1024);
      await session.execute("INSERT INTO large_data VALUES ($1)", [hugeString]);

      await expect(session.query("SELECT * FROM large_data")).rejects.toThrow(
        /Result (byte|size) limit exceeded/,
      );
    } finally {
      await session.destroy();
    }
  });
});
