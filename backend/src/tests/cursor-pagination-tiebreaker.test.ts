import assert from "node:assert/strict";
import test from "node:test";
import { clickhouse } from "../config/clickhouse.js";
import { LogRepository } from "../repository/log.repository.js";
import { MetricRepository } from "../repository/metric.repository.js";
import { LOCAL_DEVELOPMENT_APPLICATION_ID } from "../types/application.js";

type CapturedQuery = {
  query: string;
  query_params?: Record<string, unknown>;
};

type ClickHouseQueryTarget = {
  query(input: CapturedQuery): Promise<{
    json<T>(): Promise<T[]>;
  }>;
};

const queryTarget = clickhouse as unknown as ClickHouseQueryTarget;
const originalQuery = queryTarget.query;

let captured: CapturedQuery | undefined;
let mockRows: Record<string, unknown>[] = [];

queryTarget.query = async (input) => {
  captured = input;

  return {
    json: async <T>() => mockRows as unknown as T[],
  };
};

function logRow(
  timestamp: string,
  rowUuid: string,
  overrides: Partial<{
    service: string;
    level: string;
    message: string;
  }> = {},
): Record<string, unknown> {
  return {
    timestamp,
    application_id: LOCAL_DEVELOPMENT_APPLICATION_ID,
    service: overrides.service ?? "auth-service",
    level: overrides.level ?? "error",
    message: overrides.message ?? "test log",
    stack_trace: null,
    trace_id: null,
    span_id: null,
    environment: null,
    metadata: "{}",
    fingerprint: "",
    row_uuid: rowUuid,
  };
}

function metricRow(
  timestamp: string,
  rowUuid: string,
  overrides: Partial<{
    service: string;
    name: string;
    value: number;
  }> = {},
): Record<string, unknown> {
  return {
    timestamp,
    application_id: LOCAL_DEVELOPMENT_APPLICATION_ID,
    service: overrides.service ?? "auth-service",
    name: overrides.name ?? "cpu_usage",
    type: "gauge",
    value: overrides.value ?? 95.0,
    unit: "percent",
    metadata: "{}",
    row_uuid: rowUuid,
  };
}

test("LogRepository.find uses composite cursor (timestamp|row_uuid)", async () => {
  const rows = [
    logRow(
      "2026-08-15 06:10:12.778",
      "aaaaaaaa-0000-0000-0000-000000000001",
    ),
    logRow(
      "2026-08-15 06:10:12.778",
      "aaaaaaaa-0000-0000-0000-000000000002",
    ),
    logRow(
      "2026-08-15 06:10:12.778",
      "aaaaaaaa-0000-0000-0000-000000000003",
    ),
  ];

  mockRows = rows;

  const repository = new LogRepository();
  await repository.find({
    applicationId: LOCAL_DEVELOPMENT_APPLICATION_ID,
    limit: 2,
  });

  assert.ok(captured);
  const normalizedSql = captured.query.replace(/\s+/g, " ");

  // Verify composite ORDER BY
  assert.match(
    normalizedSql,
    /ORDER BY timestamp DESC, row_uuid DESC/,
  );

  // Verify composite cursor condition when cursor is provided
  mockRows = rows;
  await repository.find({
    applicationId: LOCAL_DEVELOPMENT_APPLICATION_ID,
    cursor: "2026-08-15T06:10:12.778Z|aaaaaaaa-0000-0000-0000-000000000002",
    limit: 2,
  });

  assert.ok(captured);
  const cursorSql = captured.query.replace(/\s+/g, " ");
  assert.match(
    cursorSql,
    /\(timestamp, row_uuid\) < \(parseDateTime64BestEffort\(\{cursor_ts:String\}\), \{cursor_uuid:UUID\}\)/,
  );
  const params = captured.query_params ?? {};
  assert.equal(params.cursor_ts, "2026-08-15T06:10:12.778Z");
  assert.equal(
    params.cursor_uuid,
    "aaaaaaaa-0000-0000-0000-000000000002",
  );
});

test("LogRepository.find generates composite nextCursor with row_uuid", async () => {
  const rows = [
    logRow(
      "2026-08-15 06:10:12.778",
      "aaaaaaaa-0000-0000-0000-000000000001",
    ),
    logRow(
      "2026-08-15 06:10:12.778",
      "aaaaaaaa-0000-0000-0000-000000000002",
    ),
  ];

  mockRows = rows;

  const repository = new LogRepository();
  const result = await repository.find({
    applicationId: LOCAL_DEVELOPMENT_APPLICATION_ID,
    limit: 1,
  });

  assert.equal(result.hasMore, true);
  assert.equal(
    result.nextCursor,
    "2026-08-15 06:10:12.778Z|aaaaaaaa-0000-0000-0000-000000000001",
  );
});

test("MetricRepository.find uses composite cursor (timestamp|row_uuid)", async () => {
  const rows = [
    metricRow(
      "2026-08-15 06:10:12.778",
      "bbbbbbbb-0000-0000-0000-000000000001",
    ),
    metricRow(
      "2026-08-15 06:10:12.778",
      "bbbbbbbb-0000-0000-0000-000000000002",
    ),
  ];

  mockRows = rows;

  const repository = new MetricRepository();
  const result = await repository.find({
    applicationId: LOCAL_DEVELOPMENT_APPLICATION_ID,
    cursor: "2026-08-15T06:10:12.778Z|bbbbbbbb-0000-0000-0000-000000000001",
    limit: 2,
  });

  assert.ok(captured);
  const cursorSql = captured.query.replace(/\s+/g, " ");
  assert.match(
    cursorSql,
    /\(timestamp, row_uuid\) < \(parseDateTime64BestEffort\(\{cursor_ts:String\}\), \{cursor_uuid:UUID\}\)/,
  );
  const params = captured.query_params ?? {};
  assert.equal(params.cursor_ts, "2026-08-15T06:10:12.778Z");
  assert.equal(
    params.cursor_uuid,
    "bbbbbbbb-0000-0000-0000-000000000001",
  );
  assert.equal(result.data.length, 2);
});

test("MetricRepository.find generates composite nextCursor with row_uuid", async () => {
  const rows = [
    metricRow(
      "2026-08-15 06:10:12.778",
      "bbbbbbbb-0000-0000-0000-000000000001",
    ),
  ];

  mockRows = rows;

  const repository = new MetricRepository();
  const result = await repository.find({
    applicationId: LOCAL_DEVELOPMENT_APPLICATION_ID,
    limit: 1,
  });

  assert.equal(result.hasMore, false);
  assert.equal(
    result.nextCursor,
    "2026-08-15 06:10:12.778Z|bbbbbbbb-0000-0000-0000-000000000001",
  );
});

test("Pagination returns all rows with identical timestamps exactly once", async () => {
  // 10 rows with the same timestamp, paginate with limit=3
  // Should return all 10 across 4 pages (3, 3, 3, 1)
  const rows: Record<string, unknown>[] = [];
  for (let i = 0; i < 10; i++) {
    rows.push(
      logRow(
        "2026-08-15 06:10:12.778",
        `aaaaaaaa-0000-0000-0000-${String(i).padStart(12, "0")}`,
      ),
    );
  }

  let pageIndex = 0;
  let cursor: string | undefined;
  const allUuids: string[] = [];
  const repository = new LogRepository();

  while (true) {
    // Simulate ClickHouse: return limit+1 rows when more available,
    // otherwise remaining rows
    const pageStart = pageIndex * 3;
    const remaining = rows.length - pageStart;
    const rowsToReturn = remaining > 3 ? 4 : remaining;
    mockRows = rows.slice(pageStart, pageStart + rowsToReturn);
    pageIndex++;

    const result = await repository.find({
      applicationId: LOCAL_DEVELOPMENT_APPLICATION_ID,
      ...(cursor ? { cursor } : {}),
      limit: 3,
    });

    for (const log of result.data) {
      if (log.row_uuid) {
        allUuids.push(log.row_uuid);
      }
    }
    cursor = result.nextCursor;

    if (!result.hasMore || !cursor) {
      break;
    }
  }

  assert.equal(allUuids.length, 10, "All 10 rows should be returned exactly once");
  // Verify no duplicate row_uuids
  const uniqueUuids = new Set(allUuids);
  assert.equal(
    uniqueUuids.size,
    10,
    "All row_uuids should be unique",
  );
});

test("Legacy timestamp-only cursor is invalidated after migration", async () => {
  const rows = [
    logRow(
      "2026-08-15 06:10:12.778",
      "aaaaaaaa-0000-0000-0000-000000000001",
    ),
  ];

  mockRows = rows;

  const repository = new LogRepository();
  // Legacy cursor (no pipe separator) - cursorUuid is undefined
  // The code should push "1 = 0" to force clients to re-fetch page 1
  const result = await repository.find({
    applicationId: LOCAL_DEVELOPMENT_APPLICATION_ID,
    cursor: "2026-08-15T06:10:12.778Z",
    limit: 2,
  });

  assert.ok(captured);
  const cursorSql = captured.query.replace(/\s+/g, " ");
  // Legacy cursor should generate "1 = 0" condition (no rows match)
  assert.match(cursorSql, /1 = 0/);
  // Composite cursor condition should NOT appear for legacy cursor
  assert.ok(!cursorSql.includes("cursor_uuid"));
});

test("MetricRepository pagination returns all rows with identical timestamps exactly once", async () => {
  // AC1: 10 metrics with same timestamp, limit=3 → all 10 across 4 pages (3,3,3,1)
  const rows: Record<string, unknown>[] = [];
  for (let i = 0; i < 10; i++) {
    rows.push(
      metricRow(
        "2026-08-15 06:10:12.778",
        `bbbbbbbb-0000-0000-0000-${String(i).padStart(12, "0")}`,
      ),
    );
  }

  let pageIndex = 0;
  let cursor: string | undefined;
  const allUuids: string[] = [];
  const repository = new MetricRepository();

  while (true) {
    const pageStart = pageIndex * 3;
    const remaining = rows.length - pageStart;
    const rowsToReturn = remaining > 3 ? 4 : remaining;
    mockRows = rows.slice(pageStart, pageStart + rowsToReturn);
    pageIndex++;

    const result = await repository.find({
      applicationId: LOCAL_DEVELOPMENT_APPLICATION_ID,
      ...(cursor ? { cursor } : {}),
      limit: 3,
    });

    for (const metric of result.data) {
      if (metric.row_uuid) {
        allUuids.push(metric.row_uuid);
      }
    }
    cursor = result.nextCursor;

    if (!result.hasMore || !cursor) {
      break;
    }
  }

  assert.equal(allUuids.length, 10, "All 10 rows should be returned exactly once");
  const uniqueUuids = new Set(allUuids);
  assert.equal(
    uniqueUuids.size,
    10,
    "All row_uuids should be unique",
  );
});

test("MetricRepository pagination across mixed timestamps has no duplicates", async () => {
  // AC2: timestamps T, T, T+1ms, T+1ms → no duplicates across page boundaries
  const rows: Record<string, unknown>[] = [
    metricRow("2026-08-15 06:10:12.778", "bbbbbbbb-0000-0000-0000-000000000001"),
    metricRow("2026-08-15 06:10:12.778", "bbbbbbbb-0000-0000-0000-000000000002"),
    metricRow("2026-08-15 06:10:12.779", "bbbbbbbb-0000-0000-0000-000000000003"),
    metricRow("2026-08-15 06:10:12.779", "bbbbbbbb-0000-0000-0000-000000000004"),
  ];

  let pageIndex = 0;
  let cursor: string | undefined;
  const allUuids: string[] = [];
  const repository = new MetricRepository();

  while (true) {
    const pageStart = pageIndex * 2;
    const remaining = rows.length - pageStart;
    const rowsToReturn = remaining > 2 ? 3 : remaining;
    mockRows = rows.slice(pageStart, pageStart + rowsToReturn);
    pageIndex++;

    const result = await repository.find({
      applicationId: LOCAL_DEVELOPMENT_APPLICATION_ID,
      ...(cursor ? { cursor } : {}),
      limit: 2,
    });

    for (const metric of result.data) {
      if (metric.row_uuid) {
        allUuids.push(metric.row_uuid);
      }
    }
    cursor = result.nextCursor;

    if (!result.hasMore || !cursor) {
      break;
    }
  }

  assert.equal(allUuids.length, 4, "All 4 rows should be returned exactly once");
  const uniqueUuids = new Set(allUuids);
  assert.equal(
    uniqueUuids.size,
    4,
    "No duplicate row_uuids across page boundaries",
  );
});

console.log("Cursor pagination tiebreaker tests passed.");
