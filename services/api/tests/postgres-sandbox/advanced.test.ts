import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PostgresSandbox } from "../../src/services/postgres-sandbox/sandbox";
import { createTestSandbox, isDatabaseAvailable } from "./test-utils";

const describeIf = isDatabaseAvailable ? describe : describe.skip;

describeIf("Advanced SQL Usage", () => {
  let sandbox: PostgresSandbox;

  beforeAll(() => {
    sandbox = createTestSandbox();
  });

  afterAll(async () => {
    if (sandbox) {
      await sandbox.close();
    }
  });

  it("should allow creating custom types (ENUMs)", async () => {
    await sandbox.withSession(async (session) => {
      await session.query(`
                CREATE TYPE user_status AS ENUM ('active', 'inactive', 'banned');
                CREATE TABLE users (
                    id SERIAL PRIMARY KEY,
                    status user_status NOT NULL
                );
                INSERT INTO users (status) VALUES ('active'), ('banned');
            `);

      const result = await session.query<{ status: string }>(
        "SELECT status FROM users ORDER BY id DESC LIMIT 1;",
      );

      expect(result.rows[0].status).toBe("banned");
    });
  });

  it("should allow creating and using sequences manually", async () => {
    await sandbox.withSession(async (session) => {
      await session.query(`
                CREATE SEQUENCE my_seq START 100 INCREMENT 5;
            `);

      const result = await session.query<{ nextval: string }>(`SELECT nextval('my_seq')`);

      expect(result.rows[0].nextval).toBe("100");
    });
  });

  it("should allow creating and querying views", async () => {
    await sandbox.withSession(async (session) => {
      await session.query(`
                CREATE TABLE products (id SERIAL, name TEXT, price INT);
                INSERT INTO products (name, price) VALUES ('Apple', 2), ('Laptop', 1000);
                
                CREATE VIEW expensive_products AS 
                SELECT * FROM products WHERE price > 500;
            `);

      const result = await session.query<{ name: string }>("SELECT name FROM expensive_products");

      expect(result.rows.length).toBe(1);
      expect(result.rows[0].name).toBe("Laptop");
    });
  });

  it("should allow creating custom functions", async () => {
    await sandbox.withSession(async (session) => {
      await session.query(`
                CREATE OR REPLACE FUNCTION add_numbers(a INT, b INT)
                RETURNS INT AS $$
                BEGIN
                    RETURN a + b;
                END;
                $$ LANGUAGE plpgsql;
            `);

      const result = await session.query<{ add_numbers: number }>("SELECT add_numbers(5, 7)");

      expect(result.rows[0].add_numbers).toBe(12);
    });
  });

  it("should allow learners to create their own custom schemas securely", async () => {
    await sandbox.withSession(async (session) => {
      await session.execute(`
				CREATE SCHEMA sales_dept;
				CREATE TABLE sales_dept.invoices (id SERIAL, amount INT);
				INSERT INTO sales_dept.invoices (amount) VALUES (500), (1200);
			`);

      const result = await session.query<{ amount: number }>(
        "SELECT amount FROM sales_dept.invoices ORDER BY amount DESC",
      );

      expect(result.rows.length).toBe(2);
      expect(result.rows[0].amount).toBe(1200);
    });
  });
});
