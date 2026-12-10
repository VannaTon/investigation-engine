import assert from "node:assert/strict";
import test from "node:test";
import Fastify from "fastify";
import { collectorRoutes } from "../routes/collector.routes.js";
import { CollectorService } from "../services/collector.service.js";
import type { Collector, CollectorHealth } from "../types/collector.js";

const COLLECTOR_ID = "11111111-1111-4111-8111-111111111111";
const NOW = "2026-09-20T00:00:00.000Z";

function harness() {
  const collector: Collector = {
    id: COLLECTOR_ID,
    name: "prod-collector-1",
    version: "0.100.0",
    endpoint: "https://collector.prod.example.com:4317",
    status: "healthy",
    lastHeartbeat: NOW,
    configHash: null,
    ingestKeyHash: null,
    registeredAt: NOW,
  };
  let storedInput:
    | {
        name: string;
        version: string;
        endpoint: string;
        configHash: string | null;
        ingestKeyHash: string;
      }
    | undefined;
  let healthResponse: CollectorHealth | null = null;
  let heartbeatCount = 0;

  const repository = {
    async create(input: {
      name: string;
      version: string;
      endpoint: string;
      configHash: string | null;
      ingestKeyHash: string;
    }) {
      storedInput = input;
      return { ...collector, name: input.name };
    },
    async findAll() {
      return [collector];
    },
    async findById(id: string) {
      return id === collector.id ? collector : null;
    },
    async findByIngestKeyHash(_ingestKeyHash: string) {
      return null;
    },
    async updateHeartbeat(id: string) {
      heartbeatCount++;
      if (id === collector.id) {
        return { ...collector, lastHeartbeat: NOW };
      }
      return null;
    },
    async updateStatus(_id: string, _status: Collector["status"]) {},
    async findCollectorHealth(id: string) {
      if (id !== collector.id) {
        return null;
      }
      return {
        collectorId: id,
        status: "healthy" as Collector["status"],
        uptime: 3600,
        memory: null,
        receivers: null,
        exporters: null,
        lastCheck: NOW,
      };
    },
  };

  const service = new CollectorService(repository);

  return {
    collector,
    repository,
    service,
    getStoredInput: () => storedInput,
    getHeartbeatCount: () => heartbeatCount,
    setHealthResponse: (value: CollectorHealth | null) => {
      healthResponse = value;
    },
    getHealthResponse: () => healthResponse,
  };
}

test("POST /v1/collectors/register creates a collector and returns ingest key", async () => {
  const { service } = harness();
  const body = {
    name: "prod-collector-1",
    version: "0.100.0",
    endpoint: "https://collector.prod.example.com:4317",
  };

  const result = await service.register(body);

  assert.ok(result.id);
  assert.equal(result.name, "prod-collector-1");
  assert.equal(result.version, "0.100.0");
  assert.equal(result.endpoint, "https://collector.prod.example.com:4317");
  assert.equal(result.status, "healthy");
  assert.ok(result.ingestKey);
  assert.ok(result.ingestKey.startsWith("op_collector_v1_"));
  assert.strictEqual(result.configHash, null);
});

test("POST /v1/collectors/register rejects missing required fields", async () => {
  const { service } = harness();

  await assert.rejects(
    service.register({ name: "x" }),
    (err: Error & { statusCode: number }) => {
      assert.equal(err.statusCode, 400);
      assert.ok(err.message.includes("version"));
      return true;
    },
  );

  await assert.rejects(
    service.register({ name: "x", version: "1.0" }),
    (err: Error & { statusCode: number }) => {
      assert.equal(err.statusCode, 400);
      assert.ok(err.message.includes("endpoint"));
      return true;
    },
  );
});

test("GET /v1/collectors returns all collectors", async () => {
  const { service } = harness();

  const result = await service.findAll();

  assert.ok(result.length > 0);
  assert.equal(result[0]!.id, COLLECTOR_ID);
  assert.equal(result[0]!.name, "prod-collector-1");
});

test("GET /v1/collectors/:id returns a single collector", async () => {
  const { service } = harness();

  const result = await service.findById(COLLECTOR_ID);

  assert.ok(result);
  assert.equal(result.id, COLLECTOR_ID);
});

test("GET /v1/collectors/:id throws 404 when not found", async () => {
  const { service } = harness();

  await assert.rejects(
    service.findById("00000000-0000-4000-8000-000000000000"),
    (err: Error & { statusCode: number }) => {
      assert.equal(err.statusCode, 404);
      assert.ok(err.message.includes("not found"));
      return true;
    },
  );
});

test("POST /v1/collectors/:id/heartbeat updates last_heartbeat", async () => {
  const { service, getHeartbeatCount } = harness();

  const result = await service.heartbeat(COLLECTOR_ID);

  assert.equal(getHeartbeatCount(), 1);
  assert.ok(result);
  assert.equal(result.lastHeartbeat, NOW);
});

test("POST /v1/collectors/:id/heartbeat throws 404 when not found", async () => {
  const { service } = harness();

  await assert.rejects(
    service.heartbeat("00000000-0000-4000-8000-000000000000"),
    (err: Error & { statusCode: number }) => {
      assert.equal(err.statusCode, 404);
      return true;
    },
  );
});

test("GET /v1/collectors/:id/health returns health data", async () => {
  const { service } = harness();

  const result = await service.health(COLLECTOR_ID);

  assert.ok(result);
  assert.equal(result.collectorId, COLLECTOR_ID);
  assert.equal(result.status, "healthy");
  assert.equal(result.uptime, 3600);
  assert.equal(result.lastCheck, NOW);
});

test("GET /v1/collectors/:id/health throws 404 when not found", async () => {
  const { service } = harness();

  await assert.rejects(
    service.health("00000000-0000-4000-8000-000000000000"),
    (err: Error & { statusCode: number }) => {
      assert.equal(err.statusCode, 404);
      return true;
    },
  );
});

test("routes register and respond over HTTP", async () => {
  const { service } = harness();
  const app = Fastify({ logger: false });

  await app.register(collectorRoutes, { collectorService: service });

  await app.ready();

  const registerRes = await app.inject({
    method: "POST",
    url: "/v1/collectors/register",
    payload: {
      name: "prod-collector-1",
      version: "0.100.0",
      endpoint: "https://collector.prod.example.com:4317",
    },
  });
  assert.equal(registerRes.statusCode, 201);
  const registerBody = registerRes.json() as {
    id: string;
    ingestKey: string;
  };
  assert.ok(registerBody.id);
  assert.ok(registerBody.ingestKey.startsWith("op_collector_v1_"));

  const listRes = await app.inject({
    method: "GET",
    url: "/v1/collectors",
  });
  assert.equal(listRes.statusCode, 200);
  const listBody = listRes.json() as { id: string }[];
  assert.equal(listBody.length, 1);

  const getRes = await app.inject({
    method: "GET",
    url: "/v1/collectors/" + COLLECTOR_ID,
  });
  assert.equal(getRes.statusCode, 200);
  const getBody = getRes.json() as { id: string; name: string };
  assert.equal(getBody.id, COLLECTOR_ID);
  assert.equal(getBody.name, "prod-collector-1");

  const healthRes = await app.inject({
    method: "GET",
    url: "/v1/collectors/" + COLLECTOR_ID + "/health",
  });
  assert.equal(healthRes.statusCode, 200);
  const healthBody = healthRes.json() as { status: string };
  assert.equal(healthBody.status, "healthy");

  const heartbeatRes = await app.inject({
    method: "POST",
    url: "/v1/collectors/" + COLLECTOR_ID + "/heartbeat",
  });
  assert.equal(heartbeatRes.statusCode, 200);

  await app.close();
});

test("routes return 404 for unknown collector", async () => {
  const { service } = harness();
  const app = Fastify({ logger: false });

  await app.register(collectorRoutes, { collectorService: service });
  await app.ready();

  const res = await app.inject({
    method: "GET",
    url: "/v1/collectors/00000000-0000-4000-8000-000000000000",
  });
  assert.equal(res.statusCode, 404);

  await app.close();
});
