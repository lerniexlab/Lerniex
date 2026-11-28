import { runCodeSchema } from "@lerniex/schemas";
import type { FastifyInstance } from "fastify";
import { runCodeController } from "./run-code.controller";

export async function runCodeRoutes(fastify: FastifyInstance) {
  fastify.post(
    "/",
    {
      schema: { body: runCodeSchema },
    },
    runCodeController.runCode,
  );
}
