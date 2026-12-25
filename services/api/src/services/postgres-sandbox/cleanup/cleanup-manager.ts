import type { DatabaseManager } from "../managers/database-manager";
import type { SchemaManager } from "../managers/schema-manager";
import type { PostgresSandboxConfig } from "../types";

export class CleanupManager {
  constructor(
    private databaseManager: DatabaseManager,
    _schemaManager: SchemaManager,
    private config: PostgresSandboxConfig,
  ) {}

  public async cleanupExpiredSessions(
    activeSessions: Map<string, { isExpired(): boolean; destroy(): Promise<void> }>,
  ): Promise<void> {
    for (const [id, session] of activeSessions.entries()) {
      if (session.isExpired()) {
        await session.destroy();
        activeSessions.delete(id);
      }
    }
  }

  public async cleanupAbandonedSchemas(): Promise<void> {
    const prefix = this.config.schema?.prefix ?? process.env.SANDBOX_SCHEMA_PREFIX ?? "sandbox_";

    const client = await this.databaseManager.getClient();
    try {
      // Find all schemas with the given prefix
      await client.query(
        `
                SELECT nspname AS schema_name
                FROM pg_namespace
                WHERE nspname LIKE $1
            `,
        [`${prefix}%`],
      );
    } catch (error) {
      console.error("Failed to cleanup abandoned schemas", error);
    } finally {
      client.release();
    }
  }
}
