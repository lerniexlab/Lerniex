import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PostgresSandbox } from "../../src/services/postgres-sandbox/sandbox";
import { createTestSandbox, isDatabaseAvailable } from "./test-utils";

const describeIf = isDatabaseAvailable ? describe : describe.skip;

describeIf("Session Reset", () => {
  let sandbox: PostgresSandbox;

  beforeAll(() => {
    sandbox = createTestSandbox();
  });

  afterAll(async () => {
    if (sandbox) {
      await sandbox.close();
    }
  });

  it("should drop and recreate the schema", async () => {
    const session = await sandbox.createSession();

    try {
      await session.query(`
                CREATE TABLE students (id INT, name TEXT);
                INSERT INTO students VALUES (1, 'Asif');
            `);

      const result1 = await session.query<{ name: string }>("SELECT name FROM students");
      expect(result1.rows[0].name).toBe("Asif");

      // Reset the session
      await session.reset();

      // The table should no longer exist
      await expect(session.query("SELECT name FROM students")).rejects.toThrow();

      // We should be able to create it again without conflict
      await session.query(`
                CREATE TABLE students (id INT, name TEXT);
                INSERT INTO students VALUES (2, 'Rahul');
            `);

      const result2 = await session.query<{ name: string }>("SELECT name FROM students");
      expect(result2.rows[0].name).toBe("Rahul");
    } finally {
      await session.destroy();
    }
  });
});
