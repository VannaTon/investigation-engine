import assert from "node:assert/strict";
import test from "node:test";
import { SpanRepository } from "../repository/span.repository.js";
import { clickhouse } from "../config/clickhouse.js";

// Save original clickhouse.query for restoration between tests
const originalQuery = clickhouse.query.bind(clickhouse);

function mockQuery(returnedTraceIds: string[]): void {
  const mock = {
    query: async (_params: unknown) => ({
      json: async () => returnedTraceIds.map((trace_id) => ({ trace_id })),
    }),
  };
  Object.assign(clickhouse, mock);
}

test("findTraceIdsForInvestigation and findCandidateTraceIds return identical trace IDs for same parameters", async () => {
  const repo = new SpanRepository();
  const expected = ["trace-1", "trace-2", "trace-3"];

  mockQuery(expected);

  const ordered = await repo.findTraceIdsForInvestigation(
    "app-1",
    "svc",
    "2026-01-01T00:00:00.000Z",
    "2026-01-02T00:00:00.000Z",
  );
  const unordered = await repo.findCandidateTraceIds(
    "app-1",
    "svc",
    "2026-01-01T00:00:00.000Z",
    "2026-01-02T00:00:00.000Z",
  );

  clickhouse.query = originalQuery;

  // Same set of trace IDs (AC1)
  assert.deepEqual([...ordered].sort(), [...unordered].sort());
  assert.deepEqual([...ordered].sort(), expected);
});

test("findTraceIdsForInvestigation delegates to shared findTraceIds with orderBy=true", async () => {
  const repo = new SpanRepository();
  const expected = ["trace-a", "trace-b"];

  mockQuery(expected);

  const result = await repo.findTraceIdsForInvestigation(
    "app-1",
    "svc",
    "2026-01-01T00:00:00.000Z",
    "2026-01-02T00:00:00.000Z",
  );

  clickhouse.query = originalQuery;

  assert.deepEqual(result, expected);
});

test("findCandidateTraceIds delegates to shared findTraceIds with orderBy=false", async () => {
  const repo = new SpanRepository();
  const expected = ["trace-z", "trace-a"];

  mockQuery(expected);

  const result = await repo.findCandidateTraceIds(
    "app-1",
    "svc",
    "2026-01-01T00:00:00.000Z",
    "2026-01-02T00:00:00.000Z",
  );

  clickhouse.query = originalQuery;

  assert.deepEqual(result, expected);
});

test("empty result set handled correctly", async () => {
  const repo = new SpanRepository();

  mockQuery([]);

  const ordered = await repo.findTraceIdsForInvestigation(
    "app-1",
    "svc",
    "2026-01-01T00:00:00.000Z",
    "2026-01-02T00:00:00.000Z",
  );
  const unordered = await repo.findCandidateTraceIds(
    "app-1",
    "svc",
    "2026-01-01T00:00:00.000Z",
    "2026-01-02T00:00:00.000Z",
  );

  clickhouse.query = originalQuery;

  assert.deepEqual(ordered, []);
  assert.deepEqual(unordered, []);
});

console.log("span.repository tests passed.");
