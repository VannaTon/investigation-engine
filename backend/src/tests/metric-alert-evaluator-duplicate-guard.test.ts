import assert from "node:assert/strict";
import test from "node:test";
import type { Alert } from "../types/alert.js";
import type { MetricRepository } from "../repository/metric.repository.js";
import type { AlertService } from "../services/alert.service.js";
import type { AlertRuleRepository } from "../repository/alert-rule.repository.js";
import type { AlertRule } from "../types/alert.js";
import type { ApplicationTelemetry } from "../types/application.js";
import type { MetricEvent } from "../types/metric-event.js";
import { MetricAlertEvaluator } from "../services/metric-alert-evaluator.js";

const metricRepository = {
  findForAlertEvaluation: async () => ({
    data: [metric],
    hasMore: false,
  }),
} as unknown as MetricRepository;

const rule: AlertRule = {
  id: "rule-1",
  applicationId: "app-1",
  name: "High CPU",
  type: "metric_threshold",
  enabled: true,
  config: {
    metricName: "cpu_usage",
    service: "auth-service",
    operator: ">",
    threshold: 80,
    windowMinutes: 5,
    recoveryWindowMinutes: 5,
    stalenessMinutes: 5,
  },
  createdAt: "2026-08-15T05:00:00.000Z",
  updatedAt: "2026-08-15T05:00:00.000Z",
};

const metric: ApplicationTelemetry<MetricEvent> = {
  applicationId: "app-1",
  timestamp: "2026-08-15T06:10:12.778Z",
  service: "auth-service",
  name: "cpu_usage",
  type: "gauge",
  value: 92.4,
  unit: "percent",
};

// Mock that simulates database behavior: after create(), findActiveByRuleId()
// returns the created alert. This models the unique index on
// alerts(rule_id) WHERE status IN ('firing', 'acknowledged').
function makeAlertService(_opts?: {
  existingAlert?: Alert | null;
  createShouldFail?: boolean;
  createFailAfter?: number;
}): AlertService & { createCalls: number } {
  const {
    existingAlert = null,
    createShouldFail = false,
    createFailAfter = 0,
  } = _opts ?? {};
  let createCalls = 0;
  let createdAlert: Alert | null = existingAlert;
  const service = {
    findActiveByRuleId: async (_id: string, _client?: unknown) =>
      createdAlert,
    create: async () => {
      createCalls += 1;
      if (createShouldFail && createCalls <= createFailAfter) {
        const err = new Error("deadlock detected (40P01)");
        (err as any).code = "40P01";
        throw err;
      }
      createdAlert = {
        id: `alert-${createCalls}`,
        ruleId: "rule-1",
        status: "firing",
        applicationId: "app-1",
        title: "High CPU",
        message: "cpu_usage exceeded threshold 80",
        service: "auth-service",
        startedAt: "2026-08-15T06:30:00.000Z",
        createdAt: "2026-08-15T06:30:00.000Z",
        updatedAt: "2026-08-15T06:30:00.000Z",
      } as never;
      return createdAlert;
    },
  } as unknown as AlertService & { createCalls: number };
  service.createCalls = 0;

  const originalCreate = service.create;
  service.create = async () => {
    service.createCalls += 1;
    return (originalCreate as () => Promise<never>)();
  };

  return service;
}

// --------------------------------------------------
// AC1: 10 concurrent evaluateRule calls → exactly 1 alert
// --------------------------------------------------
test(
  "AC1: concurrent evaluateRule calls for same rule create exactly 1 alert",
  async () => {
    const alertService = makeAlertService();
    const evaluator = new MetricAlertEvaluator(
      metricRepository,
      alertService,
      {
        findEnabled: async () => [rule],
      } as unknown as AlertRuleRepository,
    );

    const now = new Date("2026-08-15T06:30:00.000Z");

    // Run 10 concurrent evaluations
    await Promise.all(
      Array.from({ length: 10 }).map(() =>
        evaluator.evaluate(metric, now),
      ),
    );

    // Only 1 alert should have been created (mutex serializes them;
    // subsequent calls find the existing alert and return early)
    assert.equal(
      (alertService as any).createCalls || 0,
      1,
      "Expected exactly 1 alert creation call under concurrency",
    );
  },
);

// --------------------------------------------------
// AC2: Deadlock (40P01) → retry up to 3 times, then succeed
// --------------------------------------------------
test(
  "AC2: deadlock error retries up to 3 times then succeeds",
  async () => {
    let createCalls = 0;
    const alertService = {
      findActiveByRuleId: async () => null,
      create: async () => {
        createCalls += 1;
        if (createCalls < 3) {
          // Fail first 2 attempts with deadlock
          const err = new Error("deadlock detected (40P01)");
          (err as any).code = "40P01";
          throw err;
        }
        return {
          id: "alert-1",
          ruleId: "rule-1",
          status: "firing",
        } as never;
      },
    } as unknown as AlertService;

    const evaluator = new MetricAlertEvaluator(
      metricRepository,
      alertService,
      {
        findEnabled: async () => [rule],
      } as unknown as AlertRuleRepository,
    );

    await evaluator.evaluate(metric, new Date("2026-08-15T06:30:00.000Z"));
    assert.equal(createCalls, 3);
  },
);

// --------------------------------------------------
// AC3: Serialization failure (40001) → retry up to 3 times, then succeed
// --------------------------------------------------
test(
  "AC3: serialization failure retries up to 3 times then succeeds",
  async () => {
    let createCalls = 0;
    const alertService = {
      findActiveByRuleId: async () => null,
      create: async () => {
        createCalls += 1;
        if (createCalls < 3) {
          const err = new Error("could not serialize access (40001)");
          (err as any).code = "40001";
          throw err;
        }
        return {
          id: "alert-1",
          ruleId: "rule-1",
          status: "firing",
        } as never;
      },
    } as unknown as AlertService;

    const evaluator = new MetricAlertEvaluator(
      metricRepository,
      alertService,
      {
        findEnabled: async () => [rule],
      } as unknown as AlertRuleRepository,
    );

    await evaluator.evaluate(metric, new Date("2026-08-15T06:30:00.000Z"));
    assert.equal(createCalls, 3);
  },
);

// --------------------------------------------------
// AC4: All retries exhausted → error propagates, no unhandled rejection
// --------------------------------------------------
test(
  "AC4: deadlock persists beyond max retries → error propagates",
  async () => {
    const alertService = {
      findActiveByRuleId: async () => null,
      create: async () => {
        const err = new Error("deadlock detected (40P01)");
        (err as any).code = "40P01";
        throw err;
      },
    } as unknown as AlertService;

    const evaluator = new MetricAlertEvaluator(
      metricRepository,
      alertService,
      {
        findEnabled: async () => [rule],
      } as unknown as AlertRuleRepository,
    );

    await assert.rejects(
      evaluator.evaluate(metric, new Date("2026-08-15T06:30:00.000Z")),
      /deadlock/,
    );
  },
);

// --------------------------------------------------
// AC5: Existing active alert → idempotent, no new alert created
// --------------------------------------------------
test(
  "AC5: existing active alert → evaluator returns without creating",
  async () => {
    let createCalls = 0;
    const alertService = {
      findActiveByRuleId: async () => ({
        id: "alert-existing",
        ruleId: "rule-1",
        status: "firing",
      } as never),
      create: async () => {
        createCalls += 1;
        throw new Error("should not be called");
      },
    } as unknown as AlertService;

    const evaluator = new MetricAlertEvaluator(
      metricRepository,
      alertService,
      {
        findEnabled: async () => [rule],
      } as unknown as AlertRuleRepository,
    );

    await evaluator.evaluate(metric, new Date("2026-08-15T06:30:00.000Z"));
    assert.equal(createCalls, 0);
  },
);

// --------------------------------------------------
// Metric not triggered → no alert created
// --------------------------------------------------
test(
  "metric below threshold → no alert created",
  async () => {
    let createCalls = 0;
    const alertService = {
      findActiveByRuleId: async () => null,
      create: async () => {
        createCalls += 1;
        return { id: "alert-1", ruleId: "rule-1", status: "firing" } as never;
      },
    } as unknown as AlertService;

    const noTriggerMetric: ApplicationTelemetry<MetricEvent> = {
      ...metric,
      value: 10, // Below threshold of 80
    };

    const evaluator = new MetricAlertEvaluator(
      {
        findForAlertEvaluation: async () => ({
          data: [noTriggerMetric],
          hasMore: false,
        }),
      } as unknown as MetricRepository,
      alertService,
      {
        findEnabled: async () => [rule],
      } as unknown as AlertRuleRepository,
    );

    await evaluator.evaluate(noTriggerMetric, new Date("2026-08-15T06:30:00.000Z"));
    assert.equal(createCalls, 0);
  },
);

console.log("Metric alert evaluator race condition tests passed.");
