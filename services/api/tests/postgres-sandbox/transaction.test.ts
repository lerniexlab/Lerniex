import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PostgresSandbox } from "../../src/services/postgres-sandbox/sandbox";
import { createTestSandbox, isDatabaseAvailable } from "./test-utils";

const describeIf = isDatabaseAvailable ? describe : describe.skip;

describeIf("Session Advanced Methods", () => {
  let sandbox: PostgresSandbox;

  beforeAll(() => {
    sandbox = createTestSandbox();
  });

  afterAll(async () => {
    if (sandbox) {
      await sandbox.close();
    }
  });

  it("should execute queries and return row counts without data", async () => {
    await sandbox.withSession(async (session) => {
      await session.execute(`
                CREATE TABLE items (id SERIAL PRIMARY KEY, name TEXT);
            `);

      const insertResult = await session.execute(`
                INSERT INTO items (name) VALUES ('Sword'), ('Shield'), ('Potion');
            `);

      expect(insertResult.rowCount).toBe(3);
      expect(insertResult.durationMs).toBeGreaterThanOrEqual(0);
    });
  });

  it("should retrieve a single row using queryRow", async () => {
    await sandbox.withSession(async (session) => {
      await session.execute(`
                CREATE TABLE heroes (id SERIAL PRIMARY KEY, name TEXT);
                INSERT INTO heroes (name) VALUES ('Arthur'), ('Lancelot');
            `);

      const hero = await session.queryRow<{ name: string }>(`
                SELECT name FROM heroes WHERE id = 1;
            `);

      expect(hero).not.toBeNull();
      expect(hero?.name).toBe("Arthur");

      const missing = await session.queryRow("SELECT * FROM heroes WHERE id = 99;");
      expect(missing).toBeNull();
    });
  });

  it("should commit transactions successfully", async () => {
    await sandbox.withSession(async (session) => {
      await session.execute(`
                CREATE TABLE accounts (id SERIAL, balance INT);
                INSERT INTO accounts (balance) VALUES (100), (100);
            `);

      await session.transaction(async (tx) => {
        await tx.execute("UPDATE accounts SET balance = balance - 50 WHERE id = 1");
        await tx.execute("UPDATE accounts SET balance = balance + 50 WHERE id = 2");
      });

      const row1 = await session.queryRow<{ balance: number }>(
        "SELECT balance FROM accounts WHERE id = 1",
      );
      const row2 = await session.queryRow<{ balance: number }>(
        "SELECT balance FROM accounts WHERE id = 2",
      );

      expect(row1?.balance).toBe(50);
      expect(row2?.balance).toBe(150);
    });
  });

  it("should rollback transactions on error", async () => {
    await sandbox.withSession(async (session) => {
      await session.execute(`
                CREATE TABLE scores (id SERIAL, score INT);
                INSERT INTO scores (score) VALUES (10);
            `);

      try {
        await session.transaction(async (tx) => {
          await tx.execute("UPDATE scores SET score = 20 WHERE id = 1");
          throw new Error("Trigger a rollback!");
        });
      } catch (_e) {
        // Expected error
      }

      // Should be rolled back to 10
      const row = await session.queryRow<{ score: number }>(
        "SELECT score FROM scores WHERE id = 1",
      );
      expect(row?.score).toBe(10);
    });
  });
});
