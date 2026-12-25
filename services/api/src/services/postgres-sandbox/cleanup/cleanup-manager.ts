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
      const result = await client.query(
        `
                SELECT nspname AS schema_name
                FROM pg_namespace
                WHERE nspname LIKE $1
            `,
        [`${prefix}%`],
      );

      for (const row of result.rows) {
        const _schemaName = row.schema_name;
        // Since this runs in background, we might accidentally delete active schemas if we're not careful.
        // In a complete implementation we would cross reference with activeSessions or check a metadata table.
        // For safety, let's just assume we delete if it's very old, or only if we know it's abandoned.
        // Actually, relying on activeSessions Map memory might not cover multi-instance node processes.
        // So normally we'd check pg_stat_activity or a metadata table.
        // For now, this is a placeholder.
      }
    } catch (error) {
      console.error("Failed to cleanup abandoned schemas", error);
    } finally {
      client.release();
    }
  }
}
