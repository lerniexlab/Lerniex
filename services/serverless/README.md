# Lerniex Serverless Queue Service

Serverless event-driven queue producer and consumer service built on **Cloudflare Workers** and **Cloudflare Queues**.

---

## Architecture Overview

```
                      ┌──────────────────────┐
                      │   services/api       │
                      │   services/sandbox   │
                      │   External Webhooks  │
                      └──────────┬───────────┘
                                 │ HTTP POST
                                 ▼
                     ┌────────────────────────┐
                     │ Serverless HTTP Router │
                     │   /api/queue/publish   │
                     │   /api/queue/batch     │
                     └───────────┬────────────┘
                                 │
                     ┌───────────▼────────────┐
                     │ Cloudflare Queues      │
                     │ (lerniex-events-queue) │
                     └───────────┬────────────┘
                                 │ Batched delivery
                                 ▼
                     ┌────────────────────────┐
                     │ Queue Consumer Router  │
                     └───────────┬────────────┘
         ┌───────────────┬───────┴────────┬───────────────┐
         ▼               ▼                ▼               ▼
   [EmailHandler] [UserHandler]   [LearningHandler] [AuditHandler]
         │
         │ (On poison message / 3+ failures)
         ▼
 ┌────────────────────────┐
 │ Dead Letter Queue      │
 │ (lerniex-events-dlq)   │
 └────────────────────────┘
```

---

## Features

1. **Cloudflare Queues Integration**:
   - `EVENTS_QUEUE` (`lerniex-events-queue`): Main high-throughput queue with automatic batching (`max_batch_size: 25`, `max_batch_timeout: 5s`).
   - `DEAD_LETTER_QUEUE` (`lerniex-events-dlq`): Safely traps failing, unprocessable, or malformed messages after 3 retries without stalling the main queue.
2. **Per-Message Isolation & Resilience**:
   - A single failing message does not reject or fail the entire batch.
   - Successful messages are immediately acknowledged (`message.ack()`).
   - Transient failures (e.g. network timeouts) trigger exponential backoff retry (`message.retry({ delaySeconds })`).
   - Fatal / poisoned messages are forwarded to the DLQ and cleanly acknowledged.
3. **Type-Safe Domain Events (Zod)**:
   - `EMAIL_NOTIFICATION`: Email verification, password reset, welcome emails.
   - `USER_ACTIVITY`: User login, registration, password changes, audit logging.
   - `COURSE_PROGRESS`: Lesson progression, course completion, quiz scores.
   - `CODE_EXECUTION_AUDIT`: Sandbox execution duration, language, status, and memory stats.
   - `DEAD_LETTER_ITEM`: DLQ tracking item with failure reasons and original payload.
4. **HTTP Ingestion API**:
   - `GET /health`: Service health and queue binding status.
   - `POST /api/queue/publish`: Ingests and enqueues a single event.
   - `POST /api/queue/batch`: Ingests a batch of events (up to 100).
   - Optional `Authorization: Bearer <QUEUE_AUTH_SECRET>` or `X-Queue-Secret` header authentication.

---

## Directory Structure

```
services/serverless/
├── wrangler.jsonc            # Cloudflare Queues producer & consumer bindings
├── worker-configuration.d.ts # Generated Cloudflare environment types
├── package.json              # Package scripts & dependencies
├── src/
│   ├── index.ts              # Worker entrypoint (fetch + queue handlers)
│   ├── schemas/              # Zod message validation schemas & TypeScript types
│   │   ├── events.ts
│   │   └── index.ts
│   ├── queue/                # Cloudflare Queue management
│   │   ├── producer.ts       # Typed publishing functions (publishToQueue, publishBatchToQueue)
│   │   ├── consumer.ts       # Batch consumer logic with per-message ack/retry
│   │   ├── dlq.ts            # Dead-letter queue forwarding and consumer
│   │   └── index.ts
│   ├── handlers/             # Domain event processors
│   │   ├── router.ts         # Routes messages to domain handlers
│   │   ├── email.handler.ts
│   │   ├── user.handler.ts
│   │   ├── learning.handler.ts
│   │   ├── audit.handler.ts
│   │   └── index.ts
│   └── utils/
│       ├── auth.ts           # Shared secret / Bearer token validation
│       └── response.ts       # Standardized JSON response helpers
└── test/
    ├── index.spec.ts         # HTTP ingestion & health endpoint tests
    └── queue.spec.ts         # Queue consumer, router, and DLQ tests
```

---

## Local Development & Testing

```bash
# Run tests
pnpm --filter=serverless test

# Run type checking
pnpm --filter=serverless typecheck

# Start local Cloudflare Workers development server (with Miniflare queue emulation)
pnpm --filter=serverless dev

# Re-generate worker types after modifying wrangler.jsonc
pnpm --filter=serverless cf-typegen
```

> **Note**: Automated deployment is managed via Git / CI/CD pipeline. No manual `wrangler deploy` is required.
