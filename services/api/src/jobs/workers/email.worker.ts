import type { Job } from "bullmq";
import { Worker } from "bullmq";
import { app } from "../../app";
import { redis } from "../../clients/redis";
import { emailProvider } from "../../services/email/smtp2go.provider";
import type { EmailPayload } from "../../services/email/types";

export async function processEmailJob(job: { data: EmailPayload } | Job<EmailPayload>): Promise<void> {
  try {
    await emailProvider.sendEmail(job.data);
  } catch (error) {
    console.error("[EmailWorker] Error processing email job:", error);
    throw error;
  }

}
export const emailWorker = new Worker<EmailPayload>(
  "email",
  processEmailJob,
  {
    connection: redis,
    limiter: {
      max: 1,
      duration: 1000,
    },
  },
);

emailWorker.on("ready", () => {
  console.log("Email worker is ready and listening for jobs...");
});

emailWorker.on("completed", (job) => {
  app.log.info(`Email job completed: ${job.id}`);
});

emailWorker.on("failed", (job, err) => {
  app.log.error(`Email job failed: ${job?.id}, error: ${err.message}`);
});
