# Architecture

The system is separated into strict boundaries.

## 1. services/web
- **Next.js** application serving as the UI.
- Talks to the backend API.
- Does not communicate directly with the Sandbox or Database.

## 2. services/api
- **Fastify** service handling business logic, authentication, and database access.
- Communicates with the Sandbox API when code execution is needed.
- Source code is organized by responsibility:
  - `config/`: validated runtime configuration.
  - `db/`: Drizzle client, schema, and migrations.
  - `jobs/`: queue connections, queues, and workers.
  - `modules/`: feature boundaries containing routes, controllers, services, and schemas.
  - `plugins/`: Fastify plugins and cross-cutting request behavior.
  - `middleware/`: reusable route authorization middleware.
  - `routes/`: API route registration and prefixes.
  - `types/` and `utils/`: shared types and small framework-independent helpers.
- Feature code should stay inside its module; infrastructure code belongs in `db/`, `jobs/`, or `redis/`.

## 3. services/sandbox
- **Fastify** service that acts as the execution engine.
- Has direct access to the Docker socket (`/var/run/docker.sock` or `//./pipe/docker_engine`).
- Uses Valkey for job queuing and rate limiting.
- Never directly exposes the Docker socket or local filesystem to the containers.

## 4. packages/*
- **postgres-sandbox**: Production-ready, highly isolated PostgreSQL sandbox for safely executing untrusted SQL queries on a single shared database.

## 5. services/serverless
- **Cloudflare Worker** running an event-driven queue producer and consumer system using **Cloudflare Queues**.
- Handles high-throughput background event processing (`EMAIL_NOTIFICATION`, `USER_ACTIVITY`, `COURSE_PROGRESS`, `CODE_EXECUTION_AUDIT`).
- Configured with `EVENTS_QUEUE` (`lerniex-events-queue`) and an automatic Dead Letter Queue (`lerniex-events-dlq`).
- Provides HTTP ingestion endpoints (`POST /api/queue/publish`, `POST /api/queue/batch`) and per-message retry/isolation in batch consumers.
- Deployed automatically via Git/CI; never deployed manually.
