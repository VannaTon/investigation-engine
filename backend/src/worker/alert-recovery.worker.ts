import { MetricRepository } from "../repository/metric.repository.js";
import { AlertRuleRepository } from "../repository/alert-rule.repository.js";
import { AlertRecoveryEvaluator } from "../services/alert-recovery-evaluator.js";
import { alertService } from "../composition/alert-rule.js";

const metricRepository = new MetricRepository();
const alertRuleRepository = new AlertRuleRepository();

const recoveryEvaluator = new AlertRecoveryEvaluator(
  metricRepository,
  alertService,
  alertRuleRepository,
);

let isEvaluating = false;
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

async function run() {
  console.log("Starting alert recovery worker...");

  while (!shuttingDown) {
    if (isEvaluating) {
      await new Promise((resolve) => setTimeout(resolve, 5_000));
      continue;
    }

    isEvaluating = true;
    try {
      await recoveryEvaluator.evaluateAll();
      console.log("Alert recovery evaluation completed.");
    } catch (error) {
      console.error("Alert recovery evaluation failed:", error);
    } finally {
      isEvaluating = false;
    }

    try {
      await Promise.race([
        new Promise<void>((resolve) => setTimeout(resolve, 60_000)),
        shutdownPromise,
      ]);
    } catch {
      // shutdownPromise never rejects
    }
  }

  console.log("Alert recovery worker shutting down.");
}

run().catch((error) => {
  console.error("Alert recovery worker crashed:", error);
  process.exit(1);
});
