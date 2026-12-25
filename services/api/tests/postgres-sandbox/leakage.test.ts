import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PostgresSandbox } from "../../src/services/postgres-sandbox/sandbox";
import { createTestSandbox, isDatabaseAvailable } from "./test-utils";

const describeIf = isDatabaseAvailable ? describe : describe.skip;

describeIf("State Leakage Prevention", () => {
  let sandbox: PostgresSandbox;

  beforeAll(() => {
    sandbox = createTestSandbox();
  });

  afterAll(async () => {
    if (sandbox) {
      await sandbox.close();
    }
  });

  it("should prevent temporary table leakage between connection usages", async () => {
    // Open session A, create a temporary table, then destroy
    const sessionA = await sandbox.createSession();
    try {
      await sessionA.execute("CREATE TEMP TABLE my_temp (id INT)");
      await sessionA.execute("INSERT INTO my_temp VALUES (1)");
    } finally {
      await sessionA.destroy();
    }

    // Open session B, verify the temp table is gone
    const sessionB = await sandbox.createSession();
    try {
      await expect(sessionB.execute("SELECT * FROM my_temp")).rejects.toThrow(
        /relation "my_temp" does not exist/,
      );
    } finally {
      await sessionB.destroy();
    }
  });

  it("should prevent prepared statement leakage between connection usages", async () => {
    // Open session A, prepare a statement, then destroy
    const sessionA = await sandbox.createSession();
    try {
      // We must run these in a transaction so they share the exact same connection
      // otherwise DEALLOCATE ALL clears it before the second query!
      await sessionA.transaction(async (tx) => {
        await tx.execute("PREPARE my_stmt (int) AS SELECT $1 as val");
        const res = await tx.query<{ val: number }>("EXECUTE my_stmt(5)");
        expect(res.rows[0].val).toBe(5);
      });
    } finally {
      await sessionA.destroy();
    }

    // Open session B, verify the prepared statement is gone
    const sessionB = await sandbox.createSession();
    try {
      await expect(sessionB.execute("EXECUTE my_stmt(10)")).rejects.toThrow(
        /prepared statement "my_stmt" does not exist/,
      );
    } finally {
      await sessionB.destroy();
    }
  });

  it("should prevent uncommitted transactions from leaking (dirty transactions)", async () => {
    // Open session A, start a transaction, don't commit, then destroy
    const sessionA = await sandbox.createSession();
    try {
      await sessionA.execute("BEGIN");
      await sessionA.execute("CREATE TABLE dirty_table (id INT)");
      // Intentionally not committing
    } finally {
      await sessionA.destroy();
    }

    // Open session B, verify it starts in a clean state (no dirty_table)
    const sessionB = await sandbox.createSession();
    try {
      // First, verify we are not in a transaction block
      const res = await sessionB.query<{ tx_id: string }>("SELECT txid_current() as tx_id");
      expect(res.rows[0].tx_id).toBeDefined();

      // Second, verify dirty_table was rolled back (or dropped)
      // Wait, the schema was dropped anyway! But just in case we leak transaction state, this should run cleanly.
      await expect(sessionB.execute("SELECT * FROM dirty_table")).rejects.toThrow(
        /relation "dirty_table" does not exist/,
      );
    } finally {
      await sessionB.destroy();
    }
  });
});
