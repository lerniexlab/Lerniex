import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PostgresSandbox } from "../../src/services/postgres-sandbox/sandbox";
import { createTestSandbox, isDatabaseAvailable } from "./test-utils";

const describeIf = isDatabaseAvailable ? describe : describe.skip;

describeIf("Challenge Runner", () => {
  let sandbox: PostgresSandbox;

  beforeAll(() => {
    sandbox = createTestSandbox();
  });

  afterAll(async () => {
    if (sandbox) {
      await sandbox.close();
    }
  });

  it("should successfully run a challenge", async () => {
    const session = await sandbox.createSession();

    try {
      const result = await session.runChallenge({
        setupSql: `
                    CREATE TABLE students (id INT, name TEXT, marks INT);
                    INSERT INTO students VALUES (1, 'A', 90), (2, 'B', 70), (3, 'C', 85);
                `,
        studentSql: `
                    SELECT name FROM students WHERE marks >= 80 ORDER BY marks DESC;
                `,
        tests: [
          {
            name: "Returns correct rows",
            query: "", // Uses the studentSql result
            expected: [{ name: "A" }, { name: "C" }],
          },
        ],
      });

      expect(result.success).toBe(true);
      expect(result.results[0].passed).toBe(true);
    } finally {
      await session.destroy();
    }
  });
});
