import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PostgresSandboxError } from "../../src/services/postgres-sandbox/errors/sandbox-error";
import type { PostgresSandbox } from "../../src/services/postgres-sandbox/sandbox";
import { createTestSandbox, isDatabaseAvailable } from "./test-utils";

const describeIf = isDatabaseAvailable ? describe : describe.skip;

describeIf("Stress & Concurrency", () => {
  let sandbox: PostgresSandbox;

  beforeAll(() => {
    sandbox = createTestSandbox();
  });

  afterAll(async () => {
    if (sandbox) {
      await sandbox.close();
    }
  });

  it("should handle concurrent execution within the same session safely", async () => {
    await sandbox.withSession(async (session) => {
      await session.execute("CREATE TABLE counter (val INT)");
      await session.execute("INSERT INTO counter VALUES (0)");

      // Fire 10 updates concurrently
      const promises = [];
      for (let i = 0; i < 10; i++) {
        promises.push(session.execute("UPDATE counter SET val = val + 1"));
      }

      await Promise.all(promises);

      const result = await session.query<{ val: number }>("SELECT val FROM counter");
      expect(result.rows[0].val).toBe(10);
    });
  });

  it("should detect and handle deadlocks gracefully", async () => {
    // Postgres usually detects deadlocks in ~1s
    const sessionA = await sandbox.createSession();
    const sessionB = await sandbox.createSession();

    try {
      // Setup shared data
      await sessionA.execute("CREATE TABLE shared_locks (id INT PRIMARY KEY)");
      await sessionA.execute("INSERT INTO shared_locks VALUES (1), (2)");
      // Give session B permission to use session A's table for the sake of triggering a deadlock
      const schemaA = sessionA.schemaName;
      await sessionA.execute(`GRANT USAGE ON SCHEMA "${schemaA}" TO "${sessionB.schemaName}"`);
      await sessionA.execute(`GRANT ALL ON TABLE shared_locks TO "${sessionB.schemaName}"`);

      let resolveA: () => void;
      let resolveB: () => void;
      const waitA = new Promise<void>((r) => {
        resolveA = r;
      });
      const waitB = new Promise<void>((r) => {
        resolveB = r;
      });

      // We need to use proper .transaction() to ensure connection is held
      const txA = sessionA.transaction(async (tx) => {
        await tx.execute("UPDATE shared_locks SET id = 1 WHERE id = 1");
        resolveA?.();
        await waitB; // Wait for B to lock its row

        // Try to lock B's row
        await tx.execute("UPDATE shared_locks SET id = 2 WHERE id = 2");
      });

      const txB = sessionB.transaction(async (tx) => {
        await waitA; // Wait for A to start and lock its row
        await tx.execute(`UPDATE "${schemaA}".shared_locks SET id = 2 WHERE id = 2`);
        resolveB?.();

        // Try to lock A's row
        await tx.execute(`UPDATE "${schemaA}".shared_locks SET id = 1 WHERE id = 1`);
      });

      // One of them should fail with a deadlock detected error (40P01)
      await expect(Promise.all([txA, txB])).rejects.toThrow(PostgresSandboxError);
    } finally {
      await sessionA.destroy();
      await sessionB.destroy();
    }
  });

  it("should queue gracefully when pool connection limits are exceeded", async () => {
    // Test pool is configured with max: 5
    const sessions = [];
    try {
      const _start = Date.now();

      // Create 10 sessions simultaneously (exceeding pool limit of 5)
      const sessionPromises = [];
      for (let i = 0; i < 10; i++) {
        sessionPromises.push(sandbox.createSession());
      }

      const createdSessions = await Promise.all(sessionPromises);
      sessions.push(...createdSessions);

      expect(sessions.length).toBe(10);

      // Try to execute a query on all 10 simultaneously
      const queryPromises = sessions.map((s) => s.query("SELECT 1 as val"));
      const results = await Promise.all(queryPromises);

      expect(results.length).toBe(10);
      expect(results[0].rows[0].val).toBe(1);
    } finally {
      for (const session of sessions) {
        await session.destroy();
      }
    }
  });
});
