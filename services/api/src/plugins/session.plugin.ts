import fp from "fastify-plugin";
import {
  ACCESS_COOKIE_OPTIONS,
  ACCESS_TOKEN_COOKIE_NAME,
  REFRESH_COOKIE_OPTIONS,
  REFRESH_TOKEN_COOKIE_NAME,
} from "../constants/cookie.constants";

declare module "fastify" {
  interface FastifyReply {
    setSession(tokens: { accessToken: string; refreshToken: string }): FastifyReply;
    clearSession(): FastifyReply;
  }
}

export const sessionPlugin = fp(
  async (fastify) => {
    fastify.decorateReply(
      "setSession",
      function (tokens: { accessToken: string; refreshToken: string }) {
        const { accessToken, refreshToken } = tokens;
        return this.setCookie(
          ACCESS_TOKEN_COOKIE_NAME,
          accessToken,
          ACCESS_COOKIE_OPTIONS,
        ).setCookie(
          REFRESH_TOKEN_COOKIE_NAME,
          refreshToken,
          REFRESH_COOKIE_OPTIONS,
        );
      },
    );

    fastify.decorateReply("clearSession", function () {
      return this.clearCookie(ACCESS_TOKEN_COOKIE_NAME).clearCookie(
        REFRESH_TOKEN_COOKIE_NAME,
      );
    });
  },
  { name: "session-plugin" },
);

export default sessionPlugin;
