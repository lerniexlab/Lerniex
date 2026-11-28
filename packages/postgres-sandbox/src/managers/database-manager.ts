import { Pool, type PoolClient, type PoolConfig } from "pg";
import type { PostgresSandboxConfig } from "../types";
import type { SchemaManager } from "./schema-manager";

export class DatabaseManager {
  private pool: Pool;

  constructor(
    private config: PostgresSandboxConfig,
    private schemaManager: SchemaManager,
  ) {
    const poolConfig: PoolConfig = {
      connectionString: config.connectionString || process.env.DATABASE_URL,
      min: config.pool?.min ?? Number.parseInt(process.env.SANDBOX_POOL_MIN || "2", 10),
      max: config.pool?.max ?? Number.parseInt(process.env.SANDBOX_POOL_MAX || "20", 10),
      idleTimeoutMillis:
        config.pool?.idleTimeoutMs ??
        Number.parseInt(process.env.SANDBOX_IDLE_CONNECTION_TIMEOUT_MS || "30000", 10),
      connectionTimeoutMillis:
        config.pool?.connectionTimeoutMs ??
        Number.parseInt(process.env.SANDBOX_CONNECTION_TIMEOUT_MS || "5000", 10),
      application_name: "lerniex_postgres_sandbox",
    };

    this.pool = new Pool(poolConfig);
  }

  public async getClient(): Promise<PoolClient> {
    return this.pool.connect();
  }

  public async close(): Promise<void> {
    await this.pool.end();
  }

  public async withConnection<T>(
    schemaName: string,
    action: (client: PoolClient) => Promise<T>,
    useExecutionRole = true,
  ): Promise<T> {
    const client = await this.pool.connect();
    try {
      await this.configureConnection(client, schemaName, useExecutionRole);
      return await action(client);
    } finally {
      await this.resetConnection(client);
      client.release();
    }
  }

  private async configureConnection(
    client: PoolClient,
    schemaName: string,
    useExecutionRole: boolean,
  ): Promise<void> {
    await this.schemaManager.configureSearchPath(client, schemaName);

    const statementTimeoutMs =
      this.config.limits?.statementTimeoutMs ??
      Number.parseInt(process.env.SANDBOX_STATEMENT_TIMEOUT_MS || "3000", 10);
    const lockTimeoutMs =
      this.config.limits?.lockTimeoutMs ??
      Number.parseInt(process.env.SANDBOX_LOCK_TIMEOUT_MS || "1000", 10);
    const idleTxTimeoutMs =
      this.config.limits?.idleTransactionTimeoutMs ??
      Number.parseInt(process.env.SANDBOX_IDLE_TRANSACTION_TIMEOUT_MS || "5000", 10);

    const queries = [
      `SET statement_timeout = ${statementTimeoutMs}`,
      `SET lock_timeout = ${lockTimeoutMs}`,
      `SET idle_in_transaction_session_timeout = ${idleTxTimeoutMs}`,
    ];

    if (useExecutionRole) {
      // In our isolated architecture, the execution role is the schema name itself
      queries.push(`SET ROLE "${schemaName}"`);
    }

    await client.query(queries.join("; "));
  }

  private async resetConnection(client: PoolClient): Promise<void> {
    await client.query("ROLLBACK; DEALLOCATE ALL; RESET ALL; RESET ROLE;");
  }
}
