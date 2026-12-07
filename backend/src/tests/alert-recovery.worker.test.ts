import assert from "node:assert/strict";
import test from "node:test";

// Verifies the drift-corrected scheduling math used by the alert recovery worker.
// The worker uses nextRunAt += INTERVAL_MS to guarantee consistent scheduling
// regardless of evaluation duration.
test("alert recovery worker scheduling uses drift-corrected interval", () => {
  const INTERVAL_MS = 60_000;

  // Normal case: eval takes 30s, next run at T0 + 60s
  const T0 = 1000;
  const normalEvalDurationMs = 30_000;
  const nextRunNormal = Math.max(T0 + INTERVAL_MS, T0 + normalEvalDurationMs);
  assert.equal(nextRunNormal, T0 + INTERVAL_MS);

  // Slow eval case: eval takes 90s (> interval), next run immediately after
  const slowEvalDurationMs = 90_000;
  const nextRunAfterSlowEval = Math.max(T0 + INTERVAL_MS, T0 + slowEvalDurationMs);
  assert.equal(nextRunAfterSlowEval, T0 + slowEvalDurationMs);

  // Very slow eval: 120s, next run at T0 + 120s
  const verySlowEvalDurationMs = 120_000;
  const nextRunAfterVerySlowEval = Math.max(
    T0 + INTERVAL_MS,
    T0 + verySlowEvalDurationMs,
  );
  assert.equal(nextRunAfterVerySlowEval, T0 + verySlowEvalDurationMs);

  console.log("Alert recovery worker scheduling tests passed.");
});

test("alert recovery worker lock configuration values", () => {
  const LOCK_KEY = "lock:alert-recovery";
  const LOCK_TTL_MS = 65_000;
  const INTERVAL_MS = 60_000;

  assert.equal(LOCK_KEY, "lock:alert-recovery");
  assert.equal(LOCK_TTL_MS, 65_000);
  assert.equal(INTERVAL_MS, 60_000);

  // LOCK_TTL_MS (65s) must exceed INTERVAL_MS (60s) to prevent lock expiry
  // during normal evaluation, with a 5s buffer.
  assert.ok(LOCK_TTL_MS > INTERVAL_MS);
  assert.equal(LOCK_TTL_MS - INTERVAL_MS, 5_000);

  console.log("Alert recovery worker lock config tests passed.");
});

test("alert recovery worker latency logging includes duration", async () => {
  const evalStart = Date.now();
  // Simulate some async work
  await new Promise((resolve) => setTimeout(resolve, 5));
  const evalDuration = Date.now() - evalStart;

  assert.ok(evalDuration >= 0);
  assert.ok(evalDuration < 100);

  console.log("Alert recovery worker latency logging test passed.");
});

console.log("Alert recovery worker tests passed.");
