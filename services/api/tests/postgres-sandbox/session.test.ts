import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PostgresSandbox } from "../../src/services/postgres-sandbox/sandbox";
import { createTestSandbox, isDatabaseAvailable } from "./test-utils";

const describeIf = isDatabaseAvailable ? describe : describe.skip;

describeIf("Session Basic SQL", () => {
  let sandbox: PostgresSandbox;

  beforeAll(() => {
    sandbox = createTestSandbox();
  });

  afterAll(async () => {
    if (sandbox) {
      await sandbox.close();
    }
  });

  it("should allow creating tables and inserting data", async () => {
    await sandbox.withSession(async (session) => {
      await session.query(`
                CREATE TABLE students (
                    id SERIAL PRIMARY KEY,
                    name TEXT NOT NULL
                );
            `);

      await session.query(`
                INSERT INTO students (name) VALUES ('Asif'), ('Rahul');
            `);

      const result = await session.query<{ id: number; name: string }>(`
                SELECT * FROM students ORDER BY id;
            `);

      expect(result.rows.length).toBe(2);
      expect(result.rows[0].name).toBe("Asif");
      expect(result.rows[1].name).toBe("Rahul");
    });
  });

  it("should allow complex queries including JOINS and Subqueries", async () => {
    await sandbox.withSession(async (session) => {
      await session.query(`
                CREATE TABLE authors (
                    id SERIAL PRIMARY KEY,
                    name TEXT NOT NULL
                );
                
                CREATE TABLE books (
                    id SERIAL PRIMARY KEY,
                    title TEXT NOT NULL,
                    author_id INT REFERENCES authors(id)
                );
            `);

      await session.query(`
                INSERT INTO authors (name) VALUES ('J.K. Rowling'), ('George R.R. Martin');
                INSERT INTO books (title, author_id) VALUES 
                    ('Harry Potter', 1),
                    ('A Game of Thrones', 2),
                    ('A Clash of Kings', 2);
            `);

      const result = await session.query<{ author: string; books_count: string }>(`
                SELECT 
                    a.name AS author, 
                    COUNT(b.id) AS books_count
                FROM authors a
                LEFT JOIN books b ON a.id = b.author_id
                GROUP BY a.id
                ORDER BY a.name;
            `);

      expect(result.rows.length).toBe(2);
      expect(result.rows[0].author).toBe("George R.R. Martin");
      expect(result.rows[0].books_count).toBe("2");
      expect(result.rows[1].author).toBe("J.K. Rowling");
      expect(result.rows[1].books_count).toBe("1");
    });
  });

  it("should allow common table expressions (CTEs)", async () => {
    await sandbox.withSession(async (session) => {
      const result = await session.query<{ result: number }>(`
                WITH numbers AS (
                    SELECT * FROM generate_series(1, 5) AS n
                )
                SELECT SUM(n) AS result FROM numbers;
            `);

      expect(result.rows[0].result).toBe("15"); // SUM returns bigint as string in node-pg
    });
  });
});
