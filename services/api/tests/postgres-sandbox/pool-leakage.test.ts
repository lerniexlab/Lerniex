import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PostgresSandbox } from "../../src/services/postgres-sandbox/sandbox";
import { createTestSandbox, isDatabaseAvailable } from "./test-utils";

const describeIf = isDatabaseAvailable ? describe : describe.skip;

describeIf("Pool Leakage Prevention", () => {
  let sandbox: PostgresSandbox;

  beforeAll(() => {
    sandbox = createTestSandbox();
  });

  afterAll(async () => {
    if (sandbox) {
      await sandbox.close();
    }
  });

  it("should not leak search_path between connection usages", async () => {
    const sessionA = await sandbox.createSession();
    const sessionB = await sandbox.createSession();

    try {
      await sessionA.query("CREATE TABLE marker (id INT)");
      await sessionB.query("CREATE TABLE marker (id INT)");

      // Execute many times in parallel/sequence to force connection reuse
      for (let i = 0; i < 50; i++) {
        const s = i % 2 === 0 ? sessionA : sessionB;
        const result = await s.query<{ current_schema: string }>("SELECT current_schema()");

        // The current schema must exactly match the session's assigned schema
        expect(result.rows[0].current_schema).toBe(s.schemaName);
      }
    } finally {
      await sessionA.destroy();
      await sessionB.destroy();
    }
  });
});
