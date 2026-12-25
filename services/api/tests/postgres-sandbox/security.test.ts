import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PostgresSandbox } from "../../src/services/postgres-sandbox/sandbox";
import { createTestSandbox, isDatabaseAvailable } from "./test-utils";

const describeIf = isDatabaseAvailable ? describe : describe.skip;

describeIf("Security Exploitation", () => {
  let sandbox: PostgresSandbox;

  beforeAll(() => {
    sandbox = createTestSandbox();
  });

  afterAll(async () => {
    if (sandbox) {
      await sandbox.close();
    }
  });

  it("should reject creating databases", async () => {
    await sandbox.withSession(async (session) => {
      await expect(session.query("CREATE DATABASE hacker_db")).rejects.toThrow();
    });
  });

  it("should reject creating roles", async () => {
    await sandbox.withSession(async (session) => {
      await expect(session.query("CREATE ROLE hacker")).rejects.toThrow();
    });
  });

  it("should reject dropping existing schemas", async () => {
    await sandbox.withSession(async (session) => {
      await expect(session.query("DROP SCHEMA public CASCADE")).rejects.toThrow();
    });
  });

  it("should reject altering system configuration", async () => {
    await sandbox.withSession(async (session) => {
      await expect(session.query(`ALTER SYSTEM SET work_mem = '100MB'`)).rejects.toThrow();
    });
  });

  it("should not be able to read pg_shadow (password hashes)", async () => {
    await sandbox.withSession(async (session) => {
      await expect(session.query("SELECT * FROM pg_shadow")).rejects.toThrow();
    });
  });

  it("should reject copying to program (shell execution)", async () => {
    await sandbox.withSession(async (session) => {
      await expect(session.query(`COPY (SELECT 1) TO PROGRAM 'whoami'`)).rejects.toThrow();
    });
  });

  it("should reject changing session authorization", async () => {
    await sandbox.withSession(async (session) => {
      await expect(session.query("SET SESSION AUTHORIZATION postgres")).rejects.toThrow();
    });
  });

  it("should not allow writing to pg_class directly", async () => {
    await sandbox.withSession(async (session) => {
      await expect(
        session.query(`UPDATE pg_class SET relname = 'hacked' WHERE relname = 'pg_class'`),
      ).rejects.toThrow();
    });
  });

  it("should reject creating extensions to prevent network abuse (e.g. dblink, postgres_fdw)", async () => {
    await sandbox.withSession(async (session) => {
      await expect(session.query("CREATE EXTENSION IF NOT EXISTS dblink")).rejects.toThrow(
        /permission denied to create extension|must be superuser to create this extension/,
      );
    });
  });

  it("should gracefully handle raw fuzzing and invalid SQL payloads", async () => {
    await sandbox.withSession(async (session) => {
      const fuzzPayloads = [
        "SELECT * FROM \x00\x01\x02",
        `''''''''''''''''''''''''''''''''''''`,
        `DROP TABLE IF EXISTS ";DROP TABLE users;--";`,
        "SELECT (SELECT (SELECT (SELECT (SELECT (SELECT (SELECT (SELECT 1))))))))",
        "SELECT $1, $2, $3 \\gset", // psql macros which shouldn't work in node-postgres
      ];

      for (const payload of fuzzPayloads) {
        try {
          await session.query(payload);
        } catch (e) {
          // We expect some of these to throw a Postgres syntax error.
          // The key is they must not crash the node process or cause an uncaught exception.
          expect(e).toBeDefined();
        }
      }
    });
  });
});
