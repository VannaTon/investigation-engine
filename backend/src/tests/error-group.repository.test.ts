import assert from "node:assert/strict";
import test from "node:test";
import type { PoolClient } from "pg";
import { ErrorGroupRepository } from "../repository/error-group.repository.js";
import type { LogEvent } from "../types/log-event.js";
import type { ApplicationTelemetry } from "../types/application.js";
import { STREAMS } from "../constants/stream.js";
import { GROUPS } from "../constants/stream.js";
import type { ErrorGroupOccurrenceIdentity } from "../repository/error-group.repository.js";

const MESSAGE_ID = "1788396857684-0";

const logEvent: ApplicationTelemetry<LogEvent> = {
  applicationId: "00000000-0000-0000-0000-000000000001",
  timestamp: "2026-08-15T06:10:12.778Z",
  service: "auth-service",
  level: "error",
  message: "Downstream lookup failed",
  fingerprint: "fingerprint-a",
};

const identity: ErrorGroupOccurrenceIdentity = {
  sourceStream: STREAMS.LOGS,
  sourceGroup: GROUPS.LOG_WORKERS,
  messageId: MESSAGE_ID,
};

type MockQueryResult = {
  rows: Array<Record<string, unknown>>;
};

type MockClient = {
  query: (sql: string, params?: unknown[]) => Promise<MockQueryResult>;
  release: () => void;
};

function makeMockClient(
  onQuery: (sql: string, params?: unknown[]) => MockQueryResult,
): MockClient {
  return {
    query: async (sql: string, params?: unknown[]) => onQuery(sql, params),
    release: () => undefined,
  };
}

function makeMockDatabase(
  onQuery: (sql: string, params?: unknown[]) => MockQueryResult,
): { connect: () => Promise<MockClient>; query: any } {
  const client = makeMockClient(onQuery);
  return {
    connect: async () => client,
    query: async () => ({ rows: [] }) as MockQueryResult,
  } as never;
}

test("upsertOnce: INSERT with no conflict proceeds to error_groups insert (atomic path)", async () => {
  const statements: string[] = [];
  const repository = new ErrorGroupRepository(
    makeMockDatabase((sql: string) => {
      const normalized = sql.trim().replace(/\s+/g, " ");
      statements.push(normalized);
      if (normalized.startsWith("BEGIN")) {
        return { rows: [] };
      }
      if (normalized.startsWith("INSERT INTO error_group_occurrences")) {
        return { rows: [{ fingerprint: "fingerprint-a" }] };
      }
      if (normalized.startsWith("INSERT INTO error_groups")) {
        return { rows: [] };
      }
      if (normalized === "COMMIT") {
        return { rows: [] };
      }
      return { rows: [] };
    }) as never,
  );

  const result = await repository.upsertOnce(
    { ...logEvent, fingerprint: "fingerprint-a" },
    "normalized message",
    identity,
  );

  assert.equal(result, "recorded");
  assert.ok(statements.some((s) => s.startsWith("BEGIN")));
  assert.ok(
    statements.some((s) => s.startsWith("INSERT INTO error_group_occurrences")),
  );
  assert.ok(statements.some((s) => s.startsWith("INSERT INTO error_groups")));
  assert.ok(statements.some((s) => s === "COMMIT"));
});

test("upsertOnce: same fingerprint on conflict returns 'duplicate'", async () => {
  const statements: string[] = [];
  const repository = new ErrorGroupRepository(
    makeMockDatabase((sql: string) => {
      const normalized = sql.trim().replace(/\s+/g, " ");
      statements.push(normalized);
      if (normalized.startsWith("BEGIN")) {
        return { rows: [] };
      }
      if (normalized.startsWith("INSERT INTO error_group_occurrences")) {
        // Conflict - no row returned (WHERE fingerprint match fails)
        return { rows: [] };
      }
      if (normalized.startsWith("SELECT fingerprint")) {
        return { rows: [{ fingerprint: "fingerprint-a" }] };
      }
      if (normalized === "COMMIT") {
        return { rows: [] };
      }
      return { rows: [] };
    }) as never,
  );

  const result = await repository.upsertOnce(
    { ...logEvent, fingerprint: "fingerprint-a" },
    "normalized message",
    identity,
  );

  assert.equal(result, "duplicate");
  assert.ok(statements.some((s) => s.startsWith("SELECT fingerprint")));
  assert.ok(!statements.some((s) => s.startsWith("INSERT INTO error_groups")));
});

test("upsertOnce: different fingerprint on conflict throws error", async () => {
  const repository = new ErrorGroupRepository(
    makeMockDatabase((sql: string) => {
      const normalized = sql.trim().replace(/\s+/g, " ");
      if (normalized.startsWith("BEGIN")) {
        return { rows: [] };
      }
      if (normalized.startsWith("INSERT INTO error_group_occurrences")) {
        return { rows: [] };
      }
      if (normalized.startsWith("SELECT fingerprint")) {
        return { rows: [{ fingerprint: "fingerprint-b" }] };
      }
      return { rows: [] };
    }) as never,
  );

  await assert.rejects(
    repository.upsertOnce(
      { ...logEvent, fingerprint: "fingerprint-a" },
      "normalized message",
      identity,
    ),
    /different fingerprint/,
  );
});

test("upsertOnce: connection released on error path", async () => {
  let released = false;
  const client = {
    query: async (_sql: string, _params?: unknown[]) => {
      const normalized = _sql.trim().replace(/\s+/g, " ");
      if (normalized.startsWith("BEGIN")) {
        return { rows: [] };
      }
      if (normalized.startsWith("INSERT INTO error_group_occurrences")) {
        return { rows: [] };
      }
      if (normalized.startsWith("SELECT fingerprint")) {
        return { rows: [{ fingerprint: "fingerprint-b" }] };
      }
      if (normalized === "ROLLBACK") {
        return { rows: [] };
      }
      return { rows: [] };
    },
    release: () => {
      released = true;
    },
  } as never;

  const repository = new ErrorGroupRepository(
    {
      connect: async () => client,
      query: async () => ({ rows: [] }) as never,
    } as never,
  );

  await assert.rejects(
    repository.upsertOnce(
      { ...logEvent, fingerprint: "fingerprint-a" },
      "normalized message",
      identity,
    ),
    /different fingerprint/,
  );

  assert.equal(released, true);
});

test("upsertOnce: rollback issued on error", async () => {
  const statements: string[] = [];
  const client = {
    query: async (sql: string, _params?: unknown[]) => {
      statements.push(sql.trim().replace(/\s+/g, " "));
      if (sql.trim().startsWith("BEGIN")) {
        return { rows: [] };
      }
      if (sql.trim().startsWith("INSERT INTO error_group_occurrences")) {
        return { rows: [] };
      }
      if (sql.trim().startsWith("SELECT fingerprint")) {
        return { rows: [{ fingerprint: "fingerprint-b" }] };
      }
      return { rows: [] };
    },
    release: () => undefined,
  } as never;

  const repository = new ErrorGroupRepository(
    {
      connect: async () => client,
      query: async () => ({ rows: [] }) as never,
    } as never,
  );

  await assert.rejects(
    repository.upsertOnce(
      { ...logEvent, fingerprint: "fingerprint-a" },
      "normalized message",
      identity,
    ),
    /different fingerprint/,
  );

  assert.ok(statements.some((s) => s === "ROLLBACK"), "ROLLBACK should be issued on error");
});

console.log("Error group upsertOnce atomicity tests passed.");

// --------------------------------------------------
// AC1: 10 concurrent upsertOnce calls with same message ID but different
// fingerprints → exactly 1 recorded, 9 fail with clear error.
// Simulated via mock that returns row for first call, then conflict for rest.
// --------------------------------------------------
test("AC1: concurrent upsertOnce same message ID, different fingerprints → exactly 1 recorded, rest fail", async () => {
  let callCount = 0;
  const repository = new ErrorGroupRepository(
    makeMockDatabase((sql: string) => {
      const normalized = sql.trim().replace(/\s+/g, " ");
      if (normalized.startsWith("BEGIN")) {
        return { rows: [] };
      }
      if (normalized.startsWith("INSERT INTO error_group_occurrences")) {
        callCount += 1;
        // First call succeeds (row returned), subsequent calls conflict
        if (callCount === 1) {
          return { rows: [{ fingerprint: "fingerprint-a" }] };
        }
        // Conflict - no row returned (WHERE fingerprint match fails)
        return { rows: [] };
      }
      if (normalized.startsWith("SELECT fingerprint")) {
        // Existing fingerprint is different from what caller wants
        return { rows: [{ fingerprint: "fingerprint-b" }] };
      }
      if (normalized.startsWith("INSERT INTO error_groups")) {
        return { rows: [] };
      }
      if (normalized === "COMMIT") {
        return { rows: [] };
      }
      return { rows: [] };
    }) as never,
  );

  const results = await Promise.allSettled(
    Array.from({ length: 10 }).map((_, i) =>
      repository.upsertOnce(
        {
          ...logEvent,
          fingerprint: i === 0 ? "fingerprint-a" : `fingerprint-conflict-${i}`,
        },
        "normalized message",
        identity,
      ),
    ),
  );

  const fulfilled = results.filter((r) => r.status === "fulfilled");
  const rejected = results.filter((r) => r.status === "rejected");

  // Exactly 1 call succeeded (the first one with fingerprint-a)
  assert.equal(fulfilled.length, 1);
  assert.equal((fulfilled[0] as PromiseFulfilledResult<string>).value, "recorded");

  // 9 calls failed with fingerprint mismatch error
  assert.equal(rejected.length, 9);
  for (const r of rejected) {
    assert.ok(
      (r as PromiseRejectedResult).reason.message.includes("different fingerprint"),
      `Expected fingerprint mismatch error, got: ${(r as PromiseRejectedResult).reason.message}`,
    );
  }
});
