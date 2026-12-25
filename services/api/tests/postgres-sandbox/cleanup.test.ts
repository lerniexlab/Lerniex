import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PostgresSandbox } from "../../src/services/postgres-sandbox/sandbox";
import { createTestSandbox, isDatabaseAvailable } from "./test-utils";

const describeIf = isDatabaseAvailable ? describe : describe.skip;

describeIf("Session Cleanup", () => {
  let sandbox: PostgresSandbox;

  beforeAll(() => {
    sandbox = createTestSandbox();
  });

  afterAll(async () => {
    if (sandbox) {
      await sandbox.close();
    }
  });

  it("should be able to destroy a session completely", async () => {
    const session = await sandbox.createSession();
    const _schema = session.schemaName;

    await session.query("CREATE TABLE marker (id INT)");

    await session.destroy();

    // Calling destroy twice should not throw
    await expect(session.destroy()).resolves.not.toThrow();

    // Calling query on a destroyed session should throw
    await expect(session.query("SELECT 1")).rejects.toThrow("Session is destroyed");
  });
});
