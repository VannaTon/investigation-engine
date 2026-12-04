import assert from "node:assert/strict";
import test from "node:test";
import type { Span } from "../types/span.js";
import type { ApplicationTelemetry } from "../types/application.js";
import { SpanRepository } from "../repository/span.repository.js";
import { spanInsertDeduplicationToken } from "../worker/processor/span.processor.js";

const span: ApplicationTelemetry<Span> = {
  applicationId: "00000000-0000-0000-0000-000000000001",
  traceId: "trace-1",
  spanId: "span-1",
  service: "auth-service",
  operation: "authenticate",
  startTime: "2026-08-15T06:10:00.000Z",
  endTime: "2026-08-15T06:10:00.500Z",
  durationMs: 500,
  status: "ok",
  metadata: {},
};

test("spanInsertDeduplicationToken produces deterministic token", () => {
  const token = spanInsertDeduplicationToken("1788396857684-0");
  assert.equal(token, "spans:span-workers:1788396857684-0");
});

test("SpanRepository.save passes deduplication token via clickhouse_settings", async () => {
  const calls: Array<{ table: string; clickhouse_settings?: unknown }> = [];
  const mockInsertClient = {
    insert: async (args: { table: string; clickhouse_settings?: unknown }) => {
      calls.push(args);
    },
  } as never;

  const repository = new SpanRepository(mockInsertClient as never);

  await repository.save(span, {
    deduplicationToken: spanInsertDeduplicationToken("msg-1"),
  });

  assert.equal(calls.length, 1);
  assert.equal(calls[0]!.table, "spans");
  assert.deepEqual(calls[0]!.clickhouse_settings, {
    insert_deduplication_token: "spans:span-workers:msg-1",
  });
});

test("SpanRepository.save omits clickhouse_settings when no dedup token", async () => {
  const calls: Array<{ table: string; clickhouse_settings?: unknown }> = [];
  const mockInsertClient = {
    insert: async (args: { table: string; clickhouse_settings?: unknown }) => {
      calls.push(args);
    },
  } as never;

  const repository = new SpanRepository(mockInsertClient as never);

  await repository.save(span);

  assert.equal(calls.length, 1);
  assert.equal(calls[0]!.table, "spans");
  assert.equal(calls[0]!.clickhouse_settings, undefined);
});
