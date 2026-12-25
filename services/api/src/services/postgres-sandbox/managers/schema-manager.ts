import type { PoolClient } from "pg";
import type { PostgresSandboxConfig } from "../types";

export class SchemaManager {
  constructor(private config?: PostgresSandboxConfig) {}

  public async createSchema(client: PoolClient, schemaName: string): Promise<void> {
    // Create a dedicated role for this sandbox session
    await client.query(`CREATE ROLE "${schemaName}" WITH NOLOGIN`);

    // Create the schema owned by this dedicated role
    await client.query(`CREATE SCHEMA "${schemaName}" AUTHORIZATION "${schemaName}"`);

    // Grant CREATE on the database to the role to allow multi-schema creation by learners
    const { rows } = await client.query("SELECT current_database()");
    const dbName = rows[0].current_database;

    let retries = 5;
    while (retries > 0) {
      try {
        await client.query(`GRANT CREATE ON DATABASE "${dbName}" TO "${schemaName}"`);
        break;
      } catch (e: unknown) {
        const err = e as Record<string, unknown>;
        if (
          err.code === "XX000" ||
          (typeof err.message === "string" && err.message.includes("tuple concurrently updated"))
        ) {
          retries--;
          if (retries === 0) throw e;
          await new Promise((resolve) => setTimeout(resolve, 50 * (5 - retries)));
        } else {
          throw e;
        }
      }
    }

    // Revoke public access so other roles cannot see into it
    await client.query(`REVOKE ALL ON SCHEMA "${schemaName}" FROM PUBLIC`);
  }

  public async dropSchema(client: PoolClient, schemaName: string): Promise<void> {
    // Smart garbage collection: this automatically destroys the default schema
    // AND any custom schemas the learner created during their session.
    let retries = 5;
    while (retries > 0) {
      try {
        await client.query(`DROP OWNED BY "${schemaName}" CASCADE`);
        await client.query(`DROP ROLE IF EXISTS "${schemaName}"`);
        break;
      } catch (e: unknown) {
        const err = e as Record<string, unknown>;
        if (
          err.code === "XX000" ||
          (typeof err.message === "string" && err.message.includes("tuple concurrently updated"))
        ) {
          retries--;
          if (retries === 0) throw e;
          await new Promise((resolve) => setTimeout(resolve, 50 * (5 - retries)));
        } else {
          throw e;
        }
      }
    }
  }

  public async configureSearchPath(client: PoolClient, schemaName: string): Promise<void> {
    await client.query(`SET search_path TO "${schemaName}"`);
  }

  public async resetSearchPath(client: PoolClient): Promise<void> {
    await client.query("RESET search_path");
    // Deallocate any prepared statements left behind to prevent cross-session leakage
    await client.query("DEALLOCATE ALL");
  }
}
