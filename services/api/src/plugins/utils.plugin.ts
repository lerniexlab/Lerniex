import type { FastifyPluginAsync, FastifyReply } from "fastify";
import fp from "fastify-plugin";

type ApiResponse<T = unknown> = {
  success: boolean;
  statusCode?: number;
  message: string;
  data?: T;
  code?: string;
  details?: unknown;
  error?: unknown;
  errors?: unknown[];
};

declare module "fastify" {
  interface FastifyReply {
    respond<T = unknown>(response: ApiResponse<T>): FastifyReply;
  }
}

const utilsPlugin: FastifyPluginAsync = async (app) => {
  app.decorateReply("respond", function <T = unknown>(this: FastifyReply, payload: ApiResponse<T>) {
    const code = payload.statusCode ?? this.statusCode ?? (payload.success ? 200 : 400);
    const { statusCode, ...response } = payload;
    return this.code(code).send(response);
  });
};

export default fp(utilsPlugin, { name: "utils-plugin" });

export type { ApiResponse };
