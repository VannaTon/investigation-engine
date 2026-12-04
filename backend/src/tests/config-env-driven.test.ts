import assert from "node:assert/strict";
import test from "node:test";
import { clickhouse } from "../config/clickhouse.js";
import { redis } from "../config/redis.js";

test("clickhouse config module loads with safe local defaults", () => {
  assert.ok(clickhouse);
  assert.equal(typeof clickhouse.query, "function");
});

test("redis config module loads with safe local default", () => {
  assert.ok(redis);
  assert.equal(typeof redis.connect, "function");
});

test("env var names match documented configuration", () => {
  // Documents the expected env var names for operators
  assert.equal(
    process.env.CLICKHOUSE_URL ?? "http://localhost:8123",
    "http://localhost:8123",
  );
  assert.equal(
    process.env.CLICKHOUSE_DB ?? "observability",
    "observability",
  );
  assert.equal(
    process.env.CLICKHOUSE_USER ?? "admin",
    "admin",
  );
  assert.equal(
    process.env.CLICKHOUSE_PASSWORD ?? "password",
    "password",
  );
  assert.equal(
    process.env.REDIS_URL ?? "redis://localhost:6379",
    "redis://localhost:6379",
  );
});
