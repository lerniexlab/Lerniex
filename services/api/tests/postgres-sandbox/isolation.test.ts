import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PostgresSandboxError } from "../../src/services/postgres-sandbox/errors/sandbox-error";
import type { PostgresSandbox } from "../../src/services/postgres-sandbox/sandbox";
import { createTestSandbox, isDatabaseAvailable } from "./test-utils";

const describeIf = isDatabaseAvailable ? describe : describe.skip;

describeIf("Session Isolation", () => {
  let sandbox: PostgresSandbox;

  beforeAll(() => {
    sandbox = createTestSandbox();
  });

  afterAll(async () => {
    if (sandbox) {
      await sandbox.close();
    }
  });

  it("should prevent Sandbox A from accessing Sandbox B data", async () => {
    const sessionA = await sandbox.createSession();
    const sessionB = await sandbox.createSession();

    try {
      await sessionA.query(`
                CREATE TABLE students (id INT, name TEXT);
                INSERT INTO students VALUES (1, 'Asif');
            `);

      await sessionB.query(`
                CREATE TABLE students (id INT, name TEXT);
                INSERT INTO students VALUES (1, 'Rahul');
            `);

      const resultA = await sessionA.query<{ name: string }>("SELECT name FROM students");
      expect(resultA.rows[0].name).toBe("Asif");

      const resultB = await sessionB.query<{ name: string }>("SELECT name FROM students");
      expect(resultB.rows[0].name).toBe("Rahul");

      // Attempt to access sessionA schema from sessionB
      const schemaA = sessionA.schemaName;

      await expect(sessionB.query(`SELECT * FROM "${schemaA}".students`)).rejects.toThrow(
        PostgresSandboxError,
      );
    } finally {
      await sessionA.destroy();
      await sessionB.destroy();
    }
  });

  it("should prevent Sandbox A from modifying or dropping Sandbox B data", async () => {
    const sessionA = await sandbox.createSession();
    const sessionB = await sandbox.createSession();

    try {
      await sessionB.query("CREATE TABLE secrets (data TEXT)");

      const schemaB = sessionB.schemaName;

      // A cannot UPDATE B's table
      await expect(
        sessionA.query(`UPDATE "${schemaB}".secrets SET data = 'hacked'`),
      ).rejects.toThrow(PostgresSandboxError);

      // A cannot DROP B's table
      await expect(sessionA.query(`DROP TABLE "${schemaB}".secrets`)).rejects.toThrow(
        PostgresSandboxError,
      );

      // A cannot acquire an exclusive lock on B's table
      await expect(
        sessionA.query(`LOCK TABLE "${schemaB}".secrets IN ACCESS EXCLUSIVE MODE`),
      ).rejects.toThrow(PostgresSandboxError);
    } finally {
      await sessionA.destroy();
      await sessionB.destroy();
    }
  });

  it("should prevent Sandbox A from seeing Sandbox B tables in information_schema", async () => {
    const sessionA = await sandbox.createSession();
    const sessionB = await sandbox.createSession();

    try {
      await sessionA.query("CREATE TABLE visible_to_a (id INT)");
      await sessionB.query("CREATE TABLE visible_to_b (id INT)");

      const schemaB = sessionB.schemaName;

      const resultA = await sessionA.query<{ table_name: string }>(`
				SELECT table_name 
				FROM information_schema.tables 
				WHERE table_schema = '${schemaB}'
			`);

      // A should see absolutely zero tables belonging to B's schema
      expect(resultA.rows.length).toBe(0);
    } finally {
      await sessionA.destroy();
      await sessionB.destroy();
    }
  });
});
