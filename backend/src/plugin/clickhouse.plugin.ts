import fp from "fastify-plugin";
import { clickhouse } from "../config/clickhouse.js";
import { SchemaInitializer } from "../database/schema.js";
import { initializeApplicationIdentityStorage } from "../database/application-identity-schema.js";

export default fp(async () => {
  console.log("Connecting to ClickHouse...");

  await clickhouse.ping();

  console.log("ClickHouse connected.");

  const schema = new SchemaInitializer();

  await schema.initialize();
  await initializeApplicationIdentityStorage();
});
