import { MetricRepository } from "../repository/metric.repository.js";
import { AlertRuleRepository } from "../repository/alert-rule.repository.js";
import { AlertRecoveryEvaluator } from "../services/alert-recovery-evaluator.js";
import { alertService } from "../composition/alert-rule.js";
import { redis } from "../config/redis.js";

const metricRepository = new MetricRepository();
const alertRuleRepository = new AlertRuleRepository();

const recoveryEvaluator = new AlertRecoveryEvaluator(
  metricRepository,
  alertService,
  alertRuleRepository,
);

const LOCK_KEY = "lock:alert-recovery";
const LOCK_TTL_MS = 65_000; // Must exceed max expected evaluation time + buffer
const INTERVAL_MS = 60_000; // Target interval between evaluation starts

let shuttingDown = false;
const shutdownPromise = new Promise<void>((resolve) => {
  process.once("SIGINT", () => {
    shuttingDown = true;
    resolve();
  });
  process.once("SIGTERM", () => {
    shuttingDown = true;
    resolve();
  });
});

async function acquireLock(consumerName: string): Promise<boolean> {
  const result = await redis.set(LOCK_KEY, consumerName, {
    expiration: { type: "PX", value: LOCK_TTL_MS },
    condition: "NX",
  });
  return result === "OK";
}

async function releaseLock(consumerName: string): Promise<void> {
  // Only release if we still own the lock (avoid deleting another instance's lock)
  const current = await redis.get(LOCK_KEY);
  if (current === consumerName) {
    await redis.del(LOCK_KEY);
  }
}

async function run() {
  const consumerName = `alert-recovery-${process.pid}`;
  console.log("Starting alert recovery worker...", { consumer: consumerName });

  let nextRunAt = Date.now();

  while (!shuttingDown) {
    const now = Date.now();
    const delay = Math.max(0, nextRunAt - now);

    await Promise.race([
      new Promise<void>((resolve) => setTimeout(resolve, delay)),
      shutdownPromise,
    ]);
    if (shuttingDown) break;

    const lockAcquired = await acquireLock(consumerName);
    if (!lockAcquired) {
      console.log("Alert recovery evaluation skipped — another instance holds the lock.", {
        consumer: consumerName,
      });
      // Retry after a short backoff instead of sleeping full interval
      await new Promise((resolve) => setTimeout(resolve, 5_000));
      continue;
    }

    const evalStart = Date.now();
    try {
      await recoveryEvaluator.evaluateAll();
      const evalDuration = Date.now() - evalStart;
      console.log("Alert recovery evaluation completed.", {
        consumer: consumerName,
        durationMs: evalDuration,
      });
    } catch (error) {
      const evalDuration = Date.now() - evalStart;
      console.error("Alert recovery evaluation failed:", {
        consumer: consumerName,
        durationMs: evalDuration,
        error: error instanceof Error ? error.message : String(error),
      });
    } finally {
      await releaseLock(consumerName);
    }

    // Drift-corrected interval: schedule next run at fixed interval from last
    // scheduled start, not from completion time.
    nextRunAt = Math.max(nextRunAt + INTERVAL_MS, Date.now() + INTERVAL_MS);
  }

  console.log("Alert recovery worker shutting down.");
}

run().catch((error) => {
  console.error("Alert recovery worker crashed:", error);
  process.exit(1);
});
