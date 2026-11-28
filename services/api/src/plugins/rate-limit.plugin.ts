import type {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
  RouteGenericInterface,
} from "fastify";
import fp from "fastify-plugin";
import { redis } from "../clients/redis";

// ─── Types ─────────────────────────────────────

export interface RateLimitOption<
  Route extends RouteGenericInterface = RouteGenericInterface,
> {
  key: string | ((request: FastifyRequest<Route>) => string);
  max: number;
  timeWindow: number;
}

export type RateLimitHandler<
  Route extends RouteGenericInterface = RouteGenericInterface,
> = (
  request: FastifyRequest<Route>,
  reply: FastifyReply<Route>,
) => Promise<void>;

export interface RateLimitResult {
  allowed: number;
  current: number;
  remaining: number;
  ttl: number;
}

// ─── Fastify Declaration ────────────────────────

declare module "fastify" {
  interface FastifyInstance {
    rateLimit: <
      Route extends RouteGenericInterface = RouteGenericInterface,
    >(
      options: RateLimitOption<Route>,
    ) => RateLimitHandler<Route>;
  }
}

// ─── Lua Script ─────────────────────────────────

const luaScript = `
local key = KEYS[1]
local max = tonumber(ARGV[1])
local window = tonumber(ARGV[2])

local current = tonumber(redis.call("GET", key) or "0")

if current >= max then
    local ttl = redis.call("TTL", key)
    return {0, current, 0, math.max(ttl, 0)}
end

current = redis.call("INCR", key)

if current == 1 then
    redis.call("EXPIRE", key, window)
end

local ttl = redis.call("TTL", key)
local remaining = math.max(max - current, 0)

return {1, current, remaining, math.max(ttl, 0)}
`;

// ─── Plugin Definition ──────────────────────────

export const rateLimitPlugin = fp(
  async (fastify: FastifyInstance) => {
    let sha: string | null = null;

    try {
      sha = (await redis.script("LOAD", luaScript)) as string;
    } catch {
      // Redis might be unavailable during tests or startup; will fallback in handler
    }

    const rateLimit = <
      Route extends RouteGenericInterface = RouteGenericInterface,
    >(
      options: RateLimitOption<Route>,
    ): RateLimitHandler<Route> => {
      const { key, max, timeWindow } = options;

      return async (request: FastifyRequest<Route>, reply: FastifyReply<Route>) => {
        try {
          const rawKey = typeof key === "function" ? key(request) : key;
          const redisKey = `rate-limit:${rawKey}`;

          let result: [number, number, number, number];

          try {
            if (!sha) {
              sha = (await redis.script("LOAD", luaScript)) as string;
            }
            result = (await redis.evalsha(sha, 1, redisKey, max, timeWindow)) as [
              number,
              number,
              number,
              number,
            ];
          } catch {
            result = (await redis.eval(luaScript, 1, redisKey, max, timeWindow)) as [
              number,
              number,
              number,
              number,
            ];
          }

          const [allowed, current, remaining, ttl] = result;
          const genericReply = reply as unknown as FastifyReply;

          genericReply.header("X-RateLimit-Limit", max);
          genericReply.header("X-RateLimit-Remaining", remaining);
          genericReply.header("X-RateLimit-Reset", Math.ceil(Date.now() / 1000) + ttl);

          if (allowed === 0) {
            genericReply.header("Retry-After", ttl);

            if (typeof genericReply.respond === "function") {
              return genericReply.code(429).respond({
                statusCode: 429,
                success: false,
                code: "TOO_MANY_REQUESTS",
                message: "Too many requests. Please try again later.",
                details: {
                  limit: max,
                  current,
                  retryAfter: ttl,
                },
              });
            }

            return genericReply.code(429).send({
              statusCode: 429,
              error: "Too Many Requests",
              message: "Rate limit exceeded",
              retryAfter: ttl,
            });
          }
        } catch (error) {
          request.log.error(error, "Rate limiting error occurred, proceeding without limit");
        }
      };
    };

    fastify.decorate("rateLimit", rateLimit);
  },
  {
    name: "rate-limit-plugin",
  },
);

export default rateLimitPlugin;
