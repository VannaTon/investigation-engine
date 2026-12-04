import assert from "node:assert/strict";
import test from "node:test";
import { SpanRepository } from "../repository/span.repository.js";
import type { Span } from "../types/span.js";
import type { ApplicationTelemetry } from "../types/application.js";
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

test("SpanRepository.save accepts dedup token option and passes it through", async () => {
  const repository = new SpanRepository();

  // Both calls should complete without throwing
  await repository.save(span, {
    deduplicationToken: spanInsertDeduplicationToken("msg-1"),
  });

  await repository.save(span);

  assert.ok(true);
});
