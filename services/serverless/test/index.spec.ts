import {
  createExecutionContext,
  env,
  SELF,
  waitOnExecutionContext,
} from "cloudflare:test";
import { describe, expect, it } from "vitest";
import worker from "../src/index";

const IncomingRequest = Request<unknown, IncomingRequestCfProperties>;

describe("Serverless Queue HTTP API", () => {
  it("GET /health returns operational status and queue bindings info", async () => {
    const request = new IncomingRequest("http://example.com/health");
    const ctx = createExecutionContext();
    const response = await worker.fetch(request, env, ctx);
    await waitOnExecutionContext(ctx);

    expect(response.status).toBe(200);
    const body = (await response.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.service).toBe("lerniex-serverless");
    expect(body.data.queues.eventsQueue).toBe(true);
  });

  it("POST /api/queue/publish accepts and enqueues a valid message", async () => {
    const eventPayload = {
      type: "USER_ACTIVITY",
      payload: {
        userId: "user_test_999",
        action: "LOGIN",
        ip: "127.0.0.1",
      },
    };

    const request = new IncomingRequest("http://example.com/api/queue/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(eventPayload),
    });

    const ctx = createExecutionContext();
    const response = await worker.fetch(request, env, ctx);
    await waitOnExecutionContext(ctx);

    expect(response.status).toBe(202);
    const body = (await response.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.id).toBeDefined();
    expect(body.data.type).toBe("USER_ACTIVITY");
  });

  it("POST /api/queue/publish rejects malformed payloads with 400", async () => {
    const invalidPayload = {
      type: "EMAIL_NOTIFICATION",
      payload: {
        to: "not-an-email", // invalid email
        template: "WELCOME",
        data: {},
      },
    };

    const request = new IncomingRequest("http://example.com/api/queue/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(invalidPayload),
    });

    const ctx = createExecutionContext();
    const response = await worker.fetch(request, env, ctx);
    await waitOnExecutionContext(ctx);

    expect(response.status).toBe(400);
    const body = (await response.json()) as any;
    expect(body.success).toBe(false);
    expect(body.code).toBe("VALIDATION_ERROR");
  });

  it("POST /api/queue/batch accepts and enqueues multiple messages", async () => {
    const batchPayload = [
      {
        type: "USER_ACTIVITY",
        payload: { userId: "user_1", action: "REGISTER" },
      },
      {
        type: "COURSE_PROGRESS",
        payload: {
          userId: "user_1",
          courseId: "course_101",
          lessonId: "lesson_1",
          status: "COMPLETED",
        },
      },
    ];

    const request = new IncomingRequest("http://example.com/api/queue/batch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(batchPayload),
    });

    const ctx = createExecutionContext();
    const response = await worker.fetch(request, env, ctx);
    await waitOnExecutionContext(ctx);

    expect(response.status).toBe(202);
    const body = (await response.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.count).toBe(2);
    expect(body.data.ids).toHaveLength(2);
  });

  it("returns 404 for unknown endpoints", async () => {
    const request = new IncomingRequest("http://example.com/unknown-route");
    const ctx = createExecutionContext();
    const response = await worker.fetch(request, env, ctx);
    await waitOnExecutionContext(ctx);

    expect(response.status).toBe(404);
  });
});
