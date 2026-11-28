import { PostgreSqlContainer, type StartedPostgreSqlContainer } from "@testcontainers/postgresql";

let container: StartedPostgreSqlContainer | null = null;

export async function setup() {
  console.log("\n🐳 Starting Testcontainers PostgreSQL for Test Suite...");
  container = await new PostgreSqlContainer("postgres:17-alpine")
    .withDatabase("sandbox_db")
    .withUsername("sandbox_admin")
    .withPassword("sandbox_password")
    .start();

  const uri = container.getConnectionUri();
  process.env.DATABASE_URL = uri;
  console.log(`✅ Testcontainer ready at: ${uri}`);
}

export async function teardown() {
  if (container) {
    console.log("\n🐳 Stopping Testcontainers PostgreSQL...");
    await container.stop();
  }
}
