import type { FastifyError, FastifyInstance, FastifyReply } from "fastify";
import fp from "fastify-plugin";
import { ZodError } from "zod";
import { ApiError } from "../utils/api-error";

export function registerErrorHandler(app: FastifyInstance) {
  app.setErrorHandler((error: FastifyError, request, reply: FastifyReply) => {
    const sendResponse = (payload: {
      statusCode: number;
      success: boolean;
      message: string;
      code: string;
      details?: unknown;
      errors?: unknown[];
    }) => {
      if (typeof reply.respond === "function") {
        return reply.respond(payload);
      }
      return reply.code(payload.statusCode).send(payload);
    };

    if (error instanceof ApiError) {
      return sendResponse({
        statusCode: error.statusCode,
        success: false,
        message: error.message,
        code: error.code ?? "API_ERROR",
        ...(error.details !== undefined && { details: error.details }),
      });
    }

    if (error.code === "FST_ERR_CTP_EMPTY_JSON_BODY") {
      return sendResponse({
        statusCode: 400,
        success: false,
        message: "Request body is required",
        code: "EMPTY_REQUEST_BODY",
      });
    }

    if (error instanceof ZodError) {
      return sendResponse({
        statusCode: 400,
        success: false,
        message: "Validation failed",
        code: "VALIDATION_ERROR",
        errors: error.issues.map((item) => ({
          path: Array.isArray(item.path) ? item.path.join(".") : String(item.path ?? ""),
          message: item.message,
        })),
      });
    }

    if (error.code === "FST_ERR_VALIDATION") {
      const issues = Array.isArray((error as unknown as { issues?: unknown[] }).issues)
        ? (error as unknown as { issues: { path?: unknown[]; message: string }[] }).issues.map(
            (item) => ({
              path: Array.isArray(item.path) ? item.path.join(".") : String(item.path ?? ""),
              message: item.message,
            }),
          )
        : undefined;

      return sendResponse({
        statusCode: 400,
        success: false,
        message: error.message || "Validation failed",
        code: "VALIDATION_ERROR",
        ...(issues && { errors: issues }),
      });
    }

    request.log.error(error);

    return sendResponse({
      statusCode: 500,
      success: false,
      message: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
    });
  });
}

export const errorHandlerPlugin = fp(
  async (app) => {
    registerErrorHandler(app);
  },
  { name: "error-handler-plugin" },
);

export default errorHandlerPlugin;
