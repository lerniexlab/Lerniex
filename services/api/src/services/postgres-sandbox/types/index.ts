export interface PostgresSandboxConfig {
  connectionString?: string;

  pool?: {
    min?: number;
    max?: number;
    idleTimeoutMs?: number;
    connectionTimeoutMs?: number;
    maxUses?: number;
  };

  schema?: {
    prefix?: string;
    idLength?: number;
  };

  session?: {
    ttlMs?: number;
    idleTimeoutMs?: number;
    maxSessions?: number;
  };

  limits?: {
    statementTimeoutMs?: number;
    lockTimeoutMs?: number;
    idleTransactionTimeoutMs?: number;

    maxRows?: number;
    maxResultBytes?: number;

    maxQueryLength?: number;

    maxTables?: number;
    maxColumnsPerTable?: number;

    maxDatabaseObjects?: number;
  };

  security?: {
    executionRole?: string;
    allowTransactions?: boolean;
    allowDDL?: boolean;
    allowDML?: boolean;
    allowFunctions?: boolean;
    allowViews?: boolean;
    allowIndexes?: boolean;
    allowTriggers?: boolean;
    allowExtensions?: boolean;
    allowSequences?: boolean;
    allowTemporaryTables?: boolean;
  };

  cleanup?: {
    enabled?: boolean;
    intervalMs?: number;
    batchSize?: number;
    maxAgeMs?: number;
  };

  logging?: {
    enabled?: boolean;
    level?: "debug" | "info" | "warn" | "error";
  };
}

export interface SandboxSession {
  id: string;
  schemaName: string;
  createdAt: Date;
  expiresAt: Date;
  lastActivityAt: Date;

  query<T = unknown>(sql: string, params?: unknown[]): Promise<SandboxQueryResult<T>>;
  queryRow<T = unknown>(sql: string, params?: unknown[]): Promise<T | null>;
  execute(sql: string, params?: unknown[]): Promise<{ rowCount: number; durationMs: number }>;
  transaction<T>(action: (tx: SandboxTransaction) => Promise<T>): Promise<T>;
  runChallenge(challenge: SqlChallenge): Promise<{
    success: boolean;
    results: Array<{
      name: string;
      passed: boolean;
      error?: string;
      actual?: unknown;
      expected?: unknown;
    }>;
  }>;
  reset(): Promise<void>;
  destroy(): Promise<void>;
  isExpired(): boolean;
}

export interface SandboxQueryResult<T = unknown> {
  rows: T[];
  fields: Array<{
    name: string;
    dataTypeID: number;
    dataTypeName?: string;
  }>;
  rowCount: number;
  durationMs: number;
}

export interface SandboxTransaction {
  query<T = unknown>(sql: string, params?: unknown[]): Promise<SandboxQueryResult<T>>;
  queryRow<T = unknown>(sql: string, params?: unknown[]): Promise<T | null>;
  execute(sql: string, params?: unknown[]): Promise<{ rowCount: number; durationMs: number }>;
}

export interface SandboxError {
  code: string;
  message: string;
  detail?: string;
  hint?: string;
  position?: number;
  severity?: string;
  sqlState?: string;
}

export interface SqlTest {
  name: string;
  query: string;
  expected?: unknown;
  validator?: string;
}

export interface SqlChallenge {
  setupSql?: string;
  studentSql: string;
  tests: SqlTest[];
}

export interface SandboxMetadata {
  sessionId: string;
  schemaName: string;
  createdAt: Date;
  expiresAt: Date;
  lastActivityAt: Date;
  status: "active" | "expired" | "destroying";
}

export interface HealthStatus {
  status: "healthy" | "unhealthy";
  postgres: {
    connected: boolean;
    latencyMs: number;
  };
  pool: {
    total: number;
    idle: number;
    waiting: number;
  };
  sessions: {
    active: number;
    max: number;
  };
}

export interface SessionOptions {
  setupSql?: string;
}
