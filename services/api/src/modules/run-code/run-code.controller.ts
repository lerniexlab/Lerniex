import type { FastifyReply, FastifyRequest } from "fastify";
import { runCodeService } from "./run-code.service";

export const runCodeController = {
  async runCode(request: FastifyRequest, reply: FastifyReply) {
    const { language, code } = request.body as { language: string; code: string };
    const result = await runCodeService.execute(language, code);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Code executed successfully",
      data: result,
    });
  },
};
