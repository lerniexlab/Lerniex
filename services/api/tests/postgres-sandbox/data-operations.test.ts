import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PostgresSandbox } from "../../src/services/postgres-sandbox/sandbox";
import { createTestSandbox, isDatabaseAvailable } from "./test-utils";

const describeIf = isDatabaseAvailable ? describe : describe.skip;

describeIf("Data Operations & Integrity", () => {
  let sandbox: PostgresSandbox;

  beforeAll(() => {
    sandbox = createTestSandbox();
  });

  afterAll(async () => {
    if (sandbox) {
      await sandbox.close();
    }
  });

  it("should support aggregate and GROUP BY functions", async () => {
    await sandbox.withSession(async (session) => {
      await session.execute(`
				CREATE TABLE sales (department TEXT, amount INT);
				INSERT INTO sales VALUES ('IT', 100), ('IT', 200), ('HR', 150);
			`);

      const result = await session.query<{ department: string; total: number }>(`
				SELECT department, SUM(amount)::INT as total
				FROM sales
				GROUP BY department
				ORDER BY department
			`);

      expect(result.rows).toEqual([
        { department: "HR", total: 150 },
        { department: "IT", total: 300 },
      ]);
    });
  });

  it("should support window functions", async () => {
    await sandbox.withSession(async (session) => {
      await session.execute(`
				CREATE TABLE scores (student TEXT, score INT);
				INSERT INTO scores VALUES ('A', 90), ('B', 85), ('C', 95);
			`);

      const result = await session.query<{ student: string; rank: string }>(`
				SELECT student, RANK() OVER (ORDER BY score DESC) as rank
				FROM scores
				ORDER BY rank
			`);

      expect(result.rows[0].student).toBe("C");
      expect(result.rows[0].rank).toBe("1");
      expect(result.rows[1].student).toBe("A");
      expect(result.rows[2].student).toBe("B");
    });
  });

  it("should enforce constraint violations (UNIQUE, NOT NULL, CHECK)", async () => {
    await sandbox.withSession(async (session) => {
      await session.execute(`
				CREATE TABLE constrained (
					id INT PRIMARY KEY,
					age INT CHECK (age >= 18),
					name TEXT NOT NULL
				);
			`);

      // UNIQUE constraint
      await session.execute(`INSERT INTO constrained VALUES (1, 20, 'John')`);
      await expect(
        session.execute(`INSERT INTO constrained VALUES (1, 25, 'Jane')`),
      ).rejects.toThrow(/duplicate key value violates unique constraint/);

      // CHECK constraint
      await expect(
        session.execute(`INSERT INTO constrained VALUES (2, 16, 'Doe')`),
      ).rejects.toThrow(/violates check constraint/);

      // NOT NULL constraint
      await expect(session.execute("INSERT INTO constrained VALUES (3, 20, NULL)")).rejects.toThrow(
        /violates not-null constraint/,
      );
    });
  });

  it("should handle NULLs and edge values securely", async () => {
    await sandbox.withSession(async (session) => {
      await session.execute("CREATE TABLE test_nulls (val1 INT, val2 TEXT)");
      await session.execute(`INSERT INTO test_nulls VALUES (NULL, '')`);

      const result = await session.query("SELECT val1, val2 FROM test_nulls");
      expect(result.rows[0].val1).toBeNull();
      expect(result.rows[0].val2).toBe("");
    });
  });

  it("should handle complex data types (JSONB, Arrays, Timestamps)", async () => {
    await sandbox.withSession(async (session) => {
      await session.execute(`
				CREATE TABLE complex_data (
					metadata JSONB,
					tags TEXT[],
					created_at TIMESTAMPTZ
				);
				INSERT INTO complex_data VALUES (
					'{"key": "value"}',
					ARRAY['typescript', 'postgres'],
					'2023-01-01T12:00:00Z'
				);
			`);

      const result = await session.query<Record<string, unknown>>("SELECT * FROM complex_data");
      expect(result.rows[0].metadata).toEqual({ key: "value" });
      expect(result.rows[0].tags).toEqual(["typescript", "postgres"]);
      expect(result.rows[0].created_at instanceof Date).toBe(true);
    });
  });

  it("should support Unicode and special characters", async () => {
    await sandbox.withSession(async (session) => {
      // Create a table name with emojis and weird characters
      await session.execute(`
				CREATE TABLE "🚀_table" (
					"こんにちは" TEXT,
					"weird''col" TEXT
				);
				INSERT INTO "🚀_table" VALUES ('🌍', 'test');
			`);

      const result = await session.query<Record<string, unknown>>(
        `SELECT "こんにちは", "weird''col" FROM "🚀_table"`,
      );
      expect(result.rows[0].こんにちは).toBe("🌍");
      expect(result.rows[0]["weird''col"]).toBe("test");
    });
  });
});
