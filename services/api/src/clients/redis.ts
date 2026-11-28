import Redis from "ioredis";
import { env } from "../config/env";
const redis = new Redis(env.REDIS_URL, {
  lazyConnect: true,
  maxLoadingRetryTime: 3,
  maxRetriesPerRequest: null,
});
redis.on("error", (err) => {
  process.stderr.write(`Redis error: ${err}\n`);
});
redis.on("connect", () => {
  console.log("[Redis] Connecting...");
});

redis.on("ready", () => {
  console.log("[Redis] Ready to accept commands");
});

redis.on("close", () => {
  console.log("[Redis] Connection closed");
});

redis.on("end", () => {
  console.log("[Redis] No more reconnection attempts");
});

redis.on("error", (error) => {
  console.error("[Redis] Connection error:", error);
});
export async function checkRedisHealth() {
  try {
    if (redis.status === "wait" || redis.status === "close") await redis.connect();
    return (await redis.ping()) === "PONG";
  } catch {
    return false;
  }
}

export async function closeRedis() {
  if (redis.status !== "end") await redis.quit();
}

export { redis };
