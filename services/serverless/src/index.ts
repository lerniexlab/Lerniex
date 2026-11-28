
export interface Env {
  MAIL_QUEUE: Queue;
}

export default {
  // Producer: HTTP → Queue
  async fetch(request: Request, env: Env): Promise<Response> {
    const message = await request.json();

    await env.MAIL_QUEUE.send(message);

    return Response.json({
      success: true,
      message: "Published to queue",
    });
  },

  // Consumer: Queue → Console
  async queue(batch: MessageBatch): Promise<void> {
    for (const message of batch.messages) {
      console.log("Received:", message.body);
      message.ack();
    }

    console.log("Batch finished");
  },
} satisfies ExportedHandler<Env>;
