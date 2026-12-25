# PostgreSQL Sandbox

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A beautifully designed, perfectly isolated PostgreSQL sandbox engineered for **EdTech platforms**, **Coding Interview tools**, and **Data Science workspaces**.

Safely execute untrusted SQL queries from arbitrary users on a **single shared database** without the latency and resource overhead of booting Docker containers or spinning up individual database servers.

---

## ⚡ Why not Docker?

Traditional SQL sandboxes require booting up a Docker container or creating a physical database for every user. This approach fundamentally struggles to scale.

| Feature | 🐳 Docker-Based Sandboxes | 🎓 Lerniex PostgreSQL Sandbox |
| :--- | :--- | :--- |
| **Boot Time** | 2-5 seconds | **~5 Milliseconds** |
| **Memory Overhead** | ~100MB per user | **~0MB** (Uses existing Postgres pool) |
| **Scalability** | Hard limits on container count | Easily scales to 10,000+ concurrent sessions |
| **Infrastructure** | Requires Kubernetes or VM fleet | Just pass your existing Postgres Connection String |
| **State Cleanup** | Must tear down container | 100% native PostgreSQL Garbage Collection |

**How we do it:**
1. Connects to your existing PostgreSQL database.
2. For every student session, it instantaneously generates a **private, dynamically isolated Schema** and a **unique, NOLOGIN restricted Role**.
3. It locks the user into that schema, physically preventing them from querying other students' data or breaking the server.

---

The PostgreSQL sandbox is part of `@lerniex/api` and lives in `src/services/postgres-sandbox/`.

---

## 🚀 Quick Start (`withSession`)

The `withSession` API is the safest and easiest way to use the sandbox. It automatically acquires a connection, creates the secure jail, runs your code, and completely wipes the schema when the block finishes (or if an error is thrown).

```typescript
import { createPostgresSandbox } from "./src/services/postgres-sandbox";

// 1. Initialize the sandbox pool once for your backend server
const sandbox = createPostgresSandbox({
    connectionString: "postgres://admin:password@localhost:5432/my_db"
});

// 2. Create an isolated session for a student request
await sandbox.withSession(async (session) => {
    
    // Execute DDL (Table creation)
    await session.execute(`
        CREATE TABLE users (id SERIAL, name TEXT);
        INSERT INTO users (name) VALUES ('Alice'), ('Bob');
    `);

    // Fetch a single row safely
    const firstUser = await session.queryRow("SELECT * FROM users ORDER BY id ASC");
    console.log(firstUser); // { id: 1, name: 'Alice' }

    // Fetch multiple rows safely (with automatic limit guards)
    const result = await session.query("SELECT * FROM users");
    console.log(result.rows); // [ { id: 1, name: 'Alice' }, { id: 2, name: 'Bob' } ]
});
```

---

## 🧠 Architecture Deep-Dive: Perfect Isolation

Under the hood, the PostgreSQL sandbox employs a sophisticated, multi-layered defense-in-depth strategy to achieve Docker-level isolation on a shared database pool:

1. **Role-Based Entropy**: When a session begins, the Sandbox creates a highly randomized, NOLOGIN role (e.g. `user_sandbox_98fbc1x8y`).
2. **Schema Jail**: It creates a schema perfectly matching the role name and sets the `AUTHORIZATION` to that role.
3. **Execution Contextualization**: Before any user query runs, the Sandbox acquires a connection from the `pg` pool and aggressively rewrites its state:
   - `SET ROLE "user_sandbox_..."` (Locks the query execution context to the generated role)
   - `SET search_path TO "user_sandbox_..."` (Forces all unqualified table references into their jail)
4. **Smart Garbage Collection**: When the session ends (or timeouts trigger), the Sandbox issues `DROP OWNED BY "user_sandbox_..." CASCADE`. This is a bulletproof native PostgreSQL command that instantly obliterates every table, view, function, sequence, or custom type the user created in a single atomic transaction.
5. **State Purification**: Finally, the connection is wiped completely clean using `DEALLOCATE ALL; RESET ALL; RESET ROLE;` before returning to the pool, ensuring absolutely zero state leakage can cross-contaminate another user's session.

---

## 🔒 Security & Sandboxing Boundaries

The Sandbox guarantees absolute protection for your PostgreSQL server. Here is a breakdown of what the engine permits and exactly how it blocks malicious activity:

### ✅ What Users CAN Do (Within their isolated schema)
Students have full SQL freedom to build their own isolated architecture:

```typescript
await sandbox.withSession(async (session) => {
    // They can create ENUMs, Tables, and Views safely
    await session.execute(`
        CREATE TYPE status_enum AS ENUM ('active', 'inactive');
        CREATE TABLE members (id SERIAL, status status_enum);
        CREATE VIEW active_members AS SELECT * FROM members WHERE status = 'active';
    `);

    // They can run complex Recursive CTEs, Aggregates, and Window Functions
    const result = await session.query(`
        WITH RECURSIVE nums AS (
            SELECT 1 AS n UNION ALL SELECT n + 1 FROM nums WHERE n < 10
        )
        SELECT n, RANK() OVER (ORDER BY n DESC) FROM nums;
    `);
});
```

### 🚫 What Users CANNOT Do (Sandbox Blocks)
The Sandbox natively blocks attempts to escape the schema or harm the server. If a user tries to run these, the Promise strictly rejects with a `PostgresSandboxError`.

```typescript
await sandbox.withSession(async (session) => {
    
    // ❌ BLOCK: Cannot access other users' schemas
    await session.query(`SELECT * FROM "user_sandbox_bob".users`); 
    // -> Error: permission denied for schema user_sandbox_bob

    // ❌ BLOCK: Cannot read sensitive database passwords
    await session.query(`SELECT * FROM pg_shadow`); 
    // -> Error: permission denied for table pg_shadow

    // ❌ BLOCK: Cannot perform server configuration changes
    await session.execute(`ALTER SYSTEM SET work_mem = '100MB'`); 
    // -> Error: must be superuser to execute ALTER SYSTEM command

    // ❌ BLOCK: Cannot interact with the Server's Filesystem
    await session.execute(`COPY (SELECT 1) TO PROGRAM 'rm -rf /'`); 
    // -> Error: must be superuser or have privileges of the pg_execute_server_program role

    // ❌ BLOCK: Cannot install malicious extensions
    await session.execute(`CREATE EXTENSION dblink`); 
    // -> Error: permission denied to create extension "dblink"
    
    // ❌ BLOCK: Infinite Query Loops (Automatically Terminated by Timeout Limit)
    await session.execute(`
        WITH RECURSIVE t AS (SELECT 1 AS n UNION ALL SELECT n+1 FROM t)
        SELECT * FROM t;
    `); 
    // -> Error: canceling statement due to statement timeout
});
```

---

## 📚 API Reference

### `session.query(sql, params?)`
Executes a SQL query and returns the rows safely. Automatically enforces the `maxRows` and `maxResultBytes` limits to prevent Memory Exhaustion attacks.

### `session.queryRow(sql, params?)`
A convenience method that executes a query and returns exactly one row. If the query returns multiple rows, only the first is returned. If zero rows, returns `null`.

### `session.execute(sql, params?)`
Executes SQL (like DDL or DML) but does not return any rows. Useful for `CREATE TABLE`, `INSERT`, etc.

### `session.transaction(callback)`
For complex SQL workflows, use `transaction()` to guarantee sequential execution on a single, locked connection block.

```typescript
await session.transaction(async (tx) => {
    // Automatically issues BEGIN
    await tx.execute("UPDATE accounts SET balance = balance - 50 WHERE id = 1");
    await tx.execute("UPDATE accounts SET balance = balance + 50 WHERE id = 2");
    // Automatically issues COMMIT (or ROLLBACK if any execute throws)
});
```

---

## 🕹️ Manual Session Control (For APIs)

If you are building a REST or GraphQL API where a student session spans across multiple HTTP requests, `withSession` won't work because it requires all code to run inside a single callback block.

Instead, use `createSession()` to manually generate a session. **You are responsible for destroying it** when the user disconnects or the timeout is reached.

```typescript
// Endpoint 1: Student joins the SQL environment
app.post("/start-sandbox", async (req, res) => {
    const session = await sandbox.createSession();
    req.session.sandboxId = session.id;
    res.json({ message: "Environment ready!" });
});

// Endpoint 2: Student submits an SQL query
app.post("/run-query", async (req, res) => {
    const session = sandbox.getSession(req.session.sandboxId);
    try {
        const result = await session.query(req.body.sql);
        res.json({ rows: result.rows });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Endpoint 3: Student leaves the environment
app.post("/stop-sandbox", async (req, res) => {
    const session = sandbox.getSession(req.session.sandboxId);
    await session.destroy(); // Wipes the schema and drops the unique role
    res.json({ message: "Cleaned up." });
});
```

---

## 🏆 Educational Challenge Runner

If you're building a SQL course, the Sandbox includes a built-in Challenge Validator to evaluate student answers seamlessly.

```typescript
const challenge = await session.runChallenge({
    // What the student submitted in the code editor:
    studentSql: "SELECT name FROM employees WHERE salary >= 80000 ORDER BY name",
    
    // The test cases to validate their SQL against:
    tests: [
        {
            name: "Should return employees earning 80k or more",
            query: "", // Evaluates studentSql directly against expected output
            expected: [{ name: "Alice" }, { name: "Charlie" }],
        }
    ]
});

if (challenge.success) {
    console.log("Student passed!");
} else {
    console.log("Failed tests:", challenge.results);
}
```

---

## ⚙️ Configuration Options

You have absolute control over the Sandbox Engine limits and tolerances. Pass these options to `createPostgresSandbox(...)`:

```typescript
{
    connectionString: "postgres://user:pass@host/db",
    
    // Connection Pool Control
    pool: {
        max: 20, // Max concurrent database connections
        idleTimeoutMs: 30000 // Close idle connections after 30s
    },
    
    // Session Lifecycles
    session: {
        ttlMs: 900000,         // Hard limit: Kill session after 15 minutes
        idleTimeoutMs: 300000  // Soft limit: Kill session after 5 minutes of inactivity
    },
    
    // Defense Limits against Bad Queries
    limits: {
        statementTimeoutMs: 3000, // Kills queries that take longer than 3 seconds
        lockTimeoutMs: 1000,      // Prevents deadlock griefing
        idleTransactionTimeoutMs: 5000, // Drops transactions left open by students
        maxRows: 5000,            // Hard-caps the number of rows a user can fetch
        maxResultBytes: 5242880,  // Prevents giant JSON dumps (5MB limit)
        maxQueryLength: 100000    // Stops massive raw SQL string injections
    }
}
```

---

## 🧪 Bulletproof Enterprise-Grade Testing
This package is thoroughly tested against 50+ aggressive edge cases, making it robust for production platforms:
- **Data & SQL Integrity**: Supports Aggregates, Window Functions, Constraints (UNIQUE, NOT NULL), Arrays, JSONB, and Unicode/Emoji payloads without breaking.
- **Deep Concurrency & Stress**: Safely queues connections when pool limits are hit, isolates concurrent query executions, and gracefully handles complex Deadlocks (40P01) using native Postgres handling.
- **State Leakage Prevention**: Automatically wipes TEMP TABLEs, Prepared Statements, and uncommitted dirty transactions when a session goes back to the connection pool.
- **Resource Exhaustion Shields**: Features a native Kill-Switch for infinite recursive CTE loops, 5MB memory boundaries to prevent OOM on massive result sets, and strict query length limits.
- **Fuzzing & Security Exploits**: Hardened against raw binary fuzzing payloads, SQL injection techniques, privilege escalation attempts, cross-user DROP/UPDATE interference, and Information Schema snooping.

## API Integration Tests

The API request-lifecycle tests use `fastify.inject()` against the real `buildApp()` setup,
including its routes, validation compiler, authentication hooks, error handler, cookies, and CORS.
They isolate Redis and the email queue so the suite does not contact external services or write to a
database.

Run them from the repository root with:

```sh
pnpm --filter @lerniex/api test:api
```

The full API test command (`pnpm --filter @lerniex/api test`) also runs the PostgreSQL sandbox
integration tests, whose Vitest global setup requires Docker/Testcontainers. These tests are separate
from the API lifecycle suite and require Docker to be available.
