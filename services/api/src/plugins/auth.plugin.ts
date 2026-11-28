import type { FastifyReply, FastifyRequest } from "fastify";
import fp from "fastify-plugin";
import { env } from "../config/env";
import { ACCESS_TOKEN_COOKIE_NAME } from "../constants/cookie.constants";
import { jwtService } from "../services/jwt/jwt.service";
import type { JwtPayload, ROLE } from "../types";
import { ApiError } from "../utils/api-error";

interface AuthorizeOpt {
  roles?: ROLE | ROLE[];
}

declare module "fastify" {
  interface FastifyRequest {
    user: JwtPayload;
  }

  interface FastifyInstance {
    authenticate: (
      opt?: AuthorizeOpt,
    ) => (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
    authenticatedRoles: (
      role?: string,
    ) => (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

const authenticate = (authOpt?: AuthorizeOpt) => {
  return async (request: FastifyRequest, _reply: FastifyReply) => {
    const accessToken = request.cookies[ACCESS_TOKEN_COOKIE_NAME];
    if (!accessToken) {
      throw ApiError.unauthorized("Authentication required");
    }

    const decode = jwtService.decode(accessToken);
    if (!decode) {
      throw ApiError.unauthorized("Invalid token");
    }

    const tokenVersion = decode.header.kid;
    const getAccessTokenSecret = (): string => {
      if (tokenVersion === env.JWT_ACCESS_TOEKN_KID && env.JWT_ACCESS_TOKEN) {
        return env.JWT_ACCESS_TOKEN;
      }
      if (tokenVersion === env.JWT_OLD_ACCESS_TOKEN_KID && env.JWT_OLD_ACCESS_TOKEN) {
        return env.JWT_OLD_ACCESS_TOKEN;
      }
      // Backward compatibility for tokens issued before kid rotation
      if (!tokenVersion && env.JWT_OLD_ACCESS_TOKEN) {
        return env.JWT_OLD_ACCESS_TOKEN;
      }
      if (!tokenVersion && env.JWT_ACCESS_TOKEN) {
        return env.JWT_ACCESS_TOKEN;
      }
      throw ApiError.unauthorized("Invalid token key identifier");
    };

    const user = await jwtService.verify(accessToken, getAccessTokenSecret());
    request.user = user;

    if (authOpt?.roles) {
      const allowedRoles = Array.isArray(authOpt.roles) ? authOpt.roles : [authOpt.roles];
      if (!allowedRoles.includes(user.role)) {
        throw ApiError.forbidden("Access denied: insufficient permissions");
      }
    }
  };
};

export const authPlugin = fp(
  async (fastify) => {
    fastify.decorate("authenticate", authenticate);
  },
  { name: "auth-plugin" },
);

export default authPlugin;
