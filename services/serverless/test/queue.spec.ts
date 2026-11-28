import { env } from "cloudflare:test";
import { describe, expect, it, vi } from "vitest";
import { processQueueBatch } from "../src/queue/consumer";
import { createQueueEvent, publishToQueue } from "../src/queue/producer";
import type { QueueMessage } from "../src/schemas/events";

describe("Queue System - Consumer, Router & DLQ", () => {
  it("should create and publish a typed queue event", async () => {
    const event = createQueueEvent("EMAIL_NOTIFICATION", {
      to: "student@lerniex.me",
      template: "WELCOME",
      data: { username: "student_john" },
    });

    expect(event.id).toBeDefined();
    expect(event.type).toBe("EMAIL_NOTIFICATION");
    expect(event.payload.to).toBe("student@lerniex.me");

    // Test sending to Cloudflare Queue binding
    if (env.EVENTS_QUEUE) {
      await expect(publishToQueue(env.EVENTS_QUEUE, event)).resolves.not.toThrow();
    }
  });

  it("should process a valid batch of messages and acknowledge each", async () => {
    const emailMsg: QueueMessage = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      source: "test",
      type: "EMAIL_NOTIFICATION",
      payload: {
        to: "user@example.com",
        template: "EMAIL_VERIFICATION",
        data: { verifyUrl: "https://lerniex.me/verify" },
      },
    };

    const auditMsg: QueueMessage = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      source: "test",
      type: "CODE_EXECUTION_AUDIT",
      payload: {
        userId: "user_test_1",
        language: "typescript",
        status: "SUCCESS",
        executionTimeMs: 142,
      },
    };

    const ackSpy1 = vi.fn();
    const ackSpy2 = vi.fn();

    const mockBatch = {
      queue: "lerniex-events-queue",
      messages: [
        {
          id: "msg_1",
          timestamp: new Date(),
          body: emailMsg,
          attempts: 1,
          ack: ackSpy1,
          retry: vi.fn(),
        },
        {
          id: "msg_2",
          timestamp: new Date(),
          body: auditMsg,
          attempts: 1,
          ack: ackSpy2,
          retry: vi.fn(),
        },
      ],
      ackAll: vi.fn(),
      retryAll: vi.fn(),
    } as unknown as MessageBatch<unknown>;

    const stats = await processQueueBatch(mockBatch, env);

    expect(stats.processed).toBe(2);
    expect(stats.succeeded).toBe(2);
    expect(stats.retried).toBe(0);
    expect(stats.deadLettered).toBe(0);
    expect(ackSpy1).toHaveBeenCalledTimes(1);
    expect(ackSpy2).toHaveBeenCalledTimes(1);
  });

  it("should move malformed/corrupted messages to DLQ and ack from primary queue", async () => {
    const ackSpy = vi.fn();
    const retrySpy = vi.fn();

    const corruptedMessage = {
      id: "msg_corrupted_1",
      timestamp: new Date(),
      body: { invalid: "garbage_data", type: "NON_EXISTENT_TYPE" },
      attempts: 1,
      ack: ackSpy,
      retry: retrySpy,
    };

    const mockBatch = {
      queue: "lerniex-events-queue",
      messages: [corruptedMessage],
      ackAll: vi.fn(),
      retryAll: vi.fn(),
    } as unknown as MessageBatch<unknown>;

    const stats = await processQueueBatch(mockBatch, env);

    expect(stats.processed).toBe(1);
    expect(stats.succeeded).toBe(0);
    expect(stats.deadLettered).toBe(1);
    expect(ackSpy).toHaveBeenCalledTimes(1); // Acked from primary queue so it doesn't block the queue
    expect(retrySpy).not.toHaveBeenCalled();
  });

  it("should consume and acknowledge messages in the Dead Letter Queue without looping", async () => {
    const ackSpy = vi.fn();

    const dlqMessage = {
      id: "dlq_msg_1",
      timestamp: new Date(),
      body: {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        source: "lerniex-dlq",
        type: "DEAD_LETTER_ITEM",
        payload: {
          originalMessageId: "msg_orig_123",
          originalQueue: "lerniex-events-queue",
          attempts: 3,
          error: "External provider timeout",
          failedAt: new Date().toISOString(),
          originalBody: { test: true },
        },
      },
      attempts: 1,
      ack: ackSpy,
      retry: vi.fn(),
    };

    const mockDlqBatch = {
      queue: "lerniex-events-dlq",
      messages: [dlqMessage],
      ackAll: vi.fn(),
      retryAll: vi.fn(),
    } as unknown as MessageBatch<unknown>;

    const stats = await processQueueBatch(mockDlqBatch, env);

    expect(stats.processed).toBe(1);
    expect(stats.succeeded).toBe(1);
    expect(ackSpy).toHaveBeenCalledTimes(1);
  });
});
