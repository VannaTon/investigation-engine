import { createClient } from "redis";
import "dotenv/config";

export const redis = createClient({
  url: process.env.REDIS_URL ?? "redis://localhost:6379",
});

export async function connectRedis() {
  if (!redis.isOpen) {
    await redis.connect();
  }
}

redis.on("error", (error) => {
  console.error("Redis error", error);
});
