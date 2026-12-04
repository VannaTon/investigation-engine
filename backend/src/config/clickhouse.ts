import { createClient } from "@clickhouse/client";
import "dotenv/config";

export const clickhouse = createClient({
  url: process.env.CLICKHOUSE_URL ?? "http://localhost:8123",

  database: process.env.CLICKHOUSE_DB ?? "observability",

  username: process.env.CLICKHOUSE_USER ?? "admin",

  password: process.env.CLICKHOUSE_PASSWORD ?? "password",
});
