import { randomBytes } from "node:crypto";
import { CleanupManager } from "./cleanup/cleanup-manager";
import { DatabaseManager } from "./managers/database-manager";
import { SchemaManager } from "./managers/schema-manager";
import { PostgresSandboxSession } from "./session";
import type { HealthStatus, PostgresSandboxConfig, SandboxSession } from "./types";

export class PostgresSandbox {
  private databaseManager: DatabaseManager;
  private schemaManager: SchemaManager;
  private cleanupManager?: CleanupManager;
  private activeSessions: Map<string, PostgresSandboxSession>;
  private cleanupInterval?: NodeJS.Timeout;

  constructor(private config: PostgresSandboxConfig = {}) {
    this.activeSessions = new Map();
    this.schemaManager = new SchemaManager(config);
    this.databaseManager = new DatabaseManager(config, this.schemaManager);

    if (config.cleanup?.enabled !== false) {
      this.cleanupManager = new CleanupManager(this.databaseManager, this.schemaManager, config);
      this.startCleanupTask();
    }
  }

  public async createSession(): Promise<PostgresSandboxSession> {
    this.checkCapacity();

    const sessionId = this.generateId();
    const schemaName = this.generateSchemaName(sessionId);

    await this.databaseManager.withConnection(
      "public",
      async (client) => {
        await this.schemaManager.createSchema(client, schemaName);
      },
      false, // do not use execution role for admin tasks
    );

    const session = new PostgresSandboxSession(
      sessionId,
      schemaName,
      this.databaseManager,
      this.schemaManager,
      this.config,
    );

    this.activeSessions.set(sessionId, session);
    return session;
  }

  public async withSession<T>(action: (session: SandboxSession) => Promise<T>): Promise<T> {
    const session = await this.createSession();
    try {
      return await action(session);
    } finally {
      await session.destroy();
      this.activeSessions.delete(session.id);
    }
  }

  public async close(): Promise<void> {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    for (const session of this.activeSessions.values()) {
      await session.destroy();
    }
    this.activeSessions.clear();
    await this.databaseManager.close();
  }

  public async health(): Promise<HealthStatus> {
    let connected = false;
    let latencyMs = 0;
    try {
      const start = Date.now();
      await this.databaseManager.withConnection("public", async (client) => {
        await client.query("SELECT 1");
      });
      latencyMs = Date.now() - start;
      connected = true;
    } catch (_err) {
      connected = false;
    }

    return {
      status: connected ? "healthy" : "unhealthy",
      postgres: {
        connected,
        latencyMs,
      },
      pool: {
        total: 0, // Since we encapsulated PoolManager, we could expose status if needed.
        idle: 0,
        waiting: 0,
      },
      sessions: {
        active: this.activeSessions.size,
        max:
          this.config.session?.maxSessions ??
          Number.parseInt(process.env.SANDBOX_MAX_SESSIONS || "100", 10),
      },
    };
  }

  private startCleanupTask(): void {
    const intervalMs =
      this.config.cleanup?.intervalMs ??
      Number.parseInt(process.env.SANDBOX_CLEANUP_INTERVAL_MS || "60000", 10);
    this.cleanupInterval = setInterval(async () => {
      if (this.cleanupManager) {
        await this.cleanupManager.cleanupExpiredSessions(this.activeSessions);
        await this.cleanupManager.cleanupAbandonedSchemas();
      }
    }, intervalMs);
  }

  private generateId(): string {
    const length = this.config.schema?.idLength || 12;
    return randomBytes(length).toString("hex").substring(0, length);
  }

  private generateSchemaName(id: string): string {
    const prefix = this.config.schema?.prefix || process.env.SANDBOX_SCHEMA_PREFIX || "sandbox_";
    return `${prefix}${id}`;
  }

  private checkCapacity(): void {
    const maxSessions =
      this.config.session?.maxSessions ??
      Number.parseInt(process.env.SANDBOX_MAX_SESSIONS || "100", 10);
    if (this.activeSessions.size >= maxSessions) {
      throw new Error("SANDBOX_CAPACITY_EXCEEDED");
    }
  }
}

export function createPostgresSandbox(config: PostgresSandboxConfig): PostgresSandbox {
  return new PostgresSandbox(config);
}
