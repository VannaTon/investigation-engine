import assert from "node:assert/strict";
import test from "node:test";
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

test("MetricAlertEvaluator treats unique violation (23505) as idempotent when an active alert already exists", async (t) => {
  await t.test("rethrows when no existing alert is found after 23505", async () => {
    const alertService = {
      findActiveByRuleId: async () => null,
      create: async () => {
        const err = new Error(
          'duplicate key value violates unique constraint "idx_alerts_rule_id_active" (23505)',
        );
        (err as any).code = "23505";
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
      /duplicate key/,
    );
  });

  await t.test("is idempotent when an active alert already exists", async () => {
    let createCalls = 0;
    const alertService = {
      findActiveByRuleId: async () => {
        // First call returns null (evaluator's pre-check), second returns existing alert
        createCalls += 1;
        if (createCalls === 1) return null;
        return { id: "alert-1", ruleId: "rule-1", status: "firing" } as never;
      },
      create: async () => {
        const err = new Error(
          'duplicate key value violates unique constraint "idx_alerts_rule_id_active" (23505)',
        );
        (err as any).code = "23505";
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

    // Should not throw — the 23505 is caught, re-check finds existing alert
    await evaluator.evaluate(metric, new Date("2026-08-15T06:30:00.000Z"));
    assert.equal(createCalls, 2);
  });
});
