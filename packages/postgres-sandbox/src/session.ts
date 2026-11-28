import { deepStrictEqual } from "node:assert";
import { PostgresSandboxError } from "./errors/sandbox-error";
import type { DatabaseManager } from "./managers/database-manager";
import type { SchemaManager } from "./managers/schema-manager";
import type {
  PostgresSandboxConfig,
  SandboxQueryResult,
  SandboxSession,
  SqlChallenge,
} from "./types";

export class PostgresSandboxSession implements SandboxSession {
  public readonly id: string;
  public readonly createdAt: Date;
  public expiresAt: Date;
  public lastActivityAt: Date;
  public readonly schemaName: string;
  private isDestroyed = false;

  constructor(
    id: string,
    schemaName: string,
    private databaseManager: DatabaseManager,
    private schemaManager: SchemaManager,
    private config: PostgresSandboxConfig,
  ) {
    this.id = id;
    this.schemaName = schemaName;
    this.createdAt = new Date();
    this.lastActivityAt = new Date();

    const ttlMs =
      this.config.session?.ttlMs ??
      Number.parseInt(process.env.SANDBOX_SESSION_TTL_MS || "900000", 10);
    this.expiresAt = new Date(this.createdAt.getTime() + ttlMs);
  }

  public async query<T = unknown>(sql: string, params?: unknown[]): Promise<SandboxQueryResult<T>> {
    this.checkActive();
    this.touch();
    this.validateQueryLength(sql);

    return await this.databaseManager.withConnection(this.schemaName, async (client) => {
      return await this.executeQueryOnClient<T>(client, sql, params);
    });
  }

  public async queryRow<T = unknown>(sql: string, params?: unknown[]): Promise<T | null> {
    const result = await this.query<T>(sql, params);
    return result.rows[0] || null;
  }

  public async execute(
    sql: string,
    params?: unknown[],
  ): Promise<{ rowCount: number; durationMs: number }> {
    const result = await this.query(sql, params);
    return { rowCount: result.rowCount, durationMs: result.durationMs };
  }

  public async transaction<T>(
    action: (tx: import("./types").SandboxTransaction) => Promise<T>,
  ): Promise<T> {
    this.checkActive();
    this.touch();

    return await this.databaseManager.withConnection(this.schemaName, async (client) => {
      await this.executeQueryOnClient(client, "BEGIN");

      const tx: import("./types").SandboxTransaction = {
        query: async <U = unknown>(sql: string, params?: unknown[]) => {
          this.validateQueryLength(sql);
          this.touch();
          return await this.executeQueryOnClient<U>(client, sql, params);
        },
        queryRow: async <U = unknown>(sql: string, params?: unknown[]) => {
          this.validateQueryLength(sql);
          this.touch();
          const res = await this.executeQueryOnClient<U>(client, sql, params);
          return res.rows[0] || null;
        },
        execute: async (sql: string, params?: unknown[]) => {
          this.validateQueryLength(sql);
          this.touch();
          const res = await this.executeQueryOnClient(client, sql, params);
          return { rowCount: res.rowCount, durationMs: res.durationMs };
        },
      };

      try {
        const result = await action(tx);
        await this.executeQueryOnClient(client, "COMMIT");
        return result;
      } catch (error) {
        await this.executeQueryOnClient(client, "ROLLBACK");
        throw error;
      }
    });
  }

  private async executeQueryOnClient<T = unknown>(
    client: import("pg").PoolClient,
    sql: string,
    params?: unknown[],
  ): Promise<SandboxQueryResult<T>> {
    try {
      const startTime = Date.now();
      const normalResult = await client.query(sql, params);
      const durationMs = Date.now() - startTime;

      const resultsArray = Array.isArray(normalResult) ? normalResult : [normalResult];

      let allRows: unknown[] = [];
      let rowCount = 0;
      let fields: unknown[] = [];

      for (const res of resultsArray) {
        if (res.rows) allRows = allRows.concat(res.rows);
        if (res.rowCount) rowCount += res.rowCount;
        if (res.fields) fields = res.fields;
      }

      const maxRows =
        this.config.limits?.maxRows ?? Number.parseInt(process.env.SANDBOX_MAX_ROWS || "1000", 10);
      if (allRows.length > maxRows) {
        throw new PostgresSandboxError("Result limit exceeded", "RESULT_LIMIT_EXCEEDED");
      }

      const maxBytes =
        this.config.limits?.maxResultBytes ??
        Number.parseInt(process.env.SANDBOX_MAX_RESULT_BYTES || "1048576", 10);
      const approxSize = JSON.stringify(allRows).length;
      if (approxSize > maxBytes) {
        throw new PostgresSandboxError("Result size limit exceeded", "RESULT_LIMIT_EXCEEDED");
      }

      return {
        rows: allRows as T[],
        fields: fields.map((f: unknown) => ({
          name: (f as Record<string, string>).name,
          dataTypeID: (f as Record<string, number>).dataTypeID,
        })),
        rowCount: rowCount,
        durationMs,
      };
    } catch (e: unknown) {
      if (e instanceof PostgresSandboxError) {
        throw e;
      }
      const err = e as Record<string, unknown>;
      const message = (err.message as string) || String(e);
      throw new PostgresSandboxError(message, (err.code as string) || "UNKNOWN_ERROR", {
        detail: err.detail as string,
        hint: err.hint as string,
        position: err.position as number,
        severity: err.severity as string,
        sqlState: err.code as string,
      });
    }
  }

  public async runChallenge(challenge: SqlChallenge): Promise<{
    success: boolean;
    results: Array<{
      name: string;
      passed: boolean;
      error?: string;
      actual?: unknown;
      expected?: unknown;
    }>;
  }> {
    this.checkActive();

    const results = [];
    let allPassed = true;

    if (challenge.setupSql) {
      try {
        await this.query(challenge.setupSql);
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : String(e);
        return {
          success: false,
          results: [
            {
              name: "Setup",
              passed: false,
              error: message,
            },
          ],
        };
      }
    }

    let studentResult: SandboxQueryResult | undefined;
    try {
      studentResult = await this.query(challenge.studentSql);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      return {
        success: false,
        results: [
          {
            name: "Execution",
            passed: false,
            error: message,
          },
        ],
      };
    }

    for (const test of challenge.tests) {
      try {
        let actual: unknown;
        if (test.query) {
          const res = await this.query(test.query);
          actual = res.rows;
        } else {
          actual = studentResult.rows;
        }

        if (test.validator) {
          // We aren't fully parsing validators for now, just assuming deepEqual if expected is provided
        }

        if (test.expected !== undefined) {
          try {
            deepStrictEqual(actual, test.expected);
            results.push({
              name: test.name,
              passed: true,
              expected: test.expected,
              actual,
            });
          } catch (_e) {
            allPassed = false;
            results.push({
              name: test.name,
              passed: false,
              expected: test.expected,
              actual,
            });
          }
        }
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : String(e);
        allPassed = false;
        results.push({ name: test.name, passed: false, error: message });
      }
    }

    return { success: allPassed, results };
  }

  public async reset(): Promise<void> {
    this.checkActive();
    await this.databaseManager.withConnection(
      "public",
      async (client) => {
        await this.schemaManager.dropSchema(client, this.schemaName);
        await this.schemaManager.createSchema(client, this.schemaName);
      },
      false,
    );
  }

  public async destroy(): Promise<void> {
    if (this.isDestroyed) {
      return;
    }
    this.isDestroyed = true;
    try {
      await this.databaseManager.withConnection(
        "public",
        async (client) => {
          await this.schemaManager.dropSchema(client, this.schemaName);
        },
        false,
      );
    } catch (error) {
      console.error(`Failed to destroy schema ${this.schemaName}`, error);
    }
  }

  private validateQueryLength(sql: string) {
    const maxLength =
      this.config.limits?.maxQueryLength ??
      Number.parseInt(process.env.SANDBOX_MAX_QUERY_LENGTH || "50000", 10);
    if (sql.length > maxLength) {
      throw new PostgresSandboxError("Query length exceeded", "QUERY_TOO_LONG");
    }
  }

  private touch(): void {
    this.lastActivityAt = new Date();
  }

  private checkActive(): void {
    if (this.isDestroyed) {
      throw new Error("Session is destroyed");
    }
    if (this.isExpired()) {
      throw new Error("Session is expired");
    }
  }

  public isExpired(): boolean {
    const now = Date.now();
    if (now > this.expiresAt.getTime()) {
      return true;
    }
    const idleTimeoutMs =
      this.config.session?.idleTimeoutMs ??
      Number.parseInt(process.env.SANDBOX_SESSION_IDLE_TIMEOUT_MS || "600000", 10);
    if (now - this.lastActivityAt.getTime() > idleTimeoutMs) {
      return true;
    }
    return false;
  }
}
