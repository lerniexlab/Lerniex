import { Queue } from "bullmq";
import { redis } from "../../clients/redis";
import type { EmailPayload } from "../../services/email/types";
import "../workers/email.worker";

export const emailQueue = new Queue<EmailPayload>("email", {
  connection: redis,
});
