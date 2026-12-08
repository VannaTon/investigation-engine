import type { MetricEvent } from "../types/metric-event.js";
import type { MetricThresholdRuleConfig } from "../types/alert.js";
import type { AlertRule } from "../types/alert.js";
import { MetricRepository } from "../repository/metric.repository.js";
import { AlertService } from "./alert.service.js";
import { AlertRuleRepository } from "../repository/alert-rule.repository.js";
import type { ApplicationTelemetry } from "../types/application.js";

const MAX_RETRIES = 3;
const RETRY_BASE_MS = 10;

const DEADLOCK_CODE = "40P01";
const SERIALIZATION_CODE = "40001";
const UNIQUE_VIOLATION_CODE = "23505";

function isRetryableError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return (
    error.message.includes(DEADLOCK_CODE) ||
    error.message.includes(SERIALIZATION_CODE)
  );
}

// Per-rule mutex to prevent concurrent evaluations of the same rule from
// creating duplicate firing alerts. Each rule has a queue of waiters; the
// lock holder runs the work, then signals the next waiter.
// The database unique index on alerts(rule_id) WHERE status IN
// ('firing', 'acknowledged') is a secondary safety net for multi-instance
// deployments.
type RuleLock = {
  locked: boolean;
  queue: Array<() => void>;
};

const ruleLocks = new Map<string, RuleLock>();

async function withRuleLock(
  ruleId: string,
  work: () => Promise<void>,
): Promise<void> {
  let entry = ruleLocks.get(ruleId);
  if (!entry) {
    entry = { locked: false, queue: [] };
    ruleLocks.set(ruleId, entry);
  }

  // Fast path: lock is free, acquire it immediately
  if (!entry.locked) {
    entry.locked = true;
    try {
      await work();
    } finally {
      entry.locked = false;
      const next = entry.queue.shift();
      if (next) {
        entry.locked = true;
        next(); // Signal the next waiter to proceed
      }
    }
    return;
  }

  // Lock is held: queue our work and wait to be signaled
  await new Promise<void>((resolve) => {
    entry.queue.push(resolve);
  });

  // We've been signaled: we now hold the lock
  try {
    await work();
  } finally {
    entry.locked = false;
    const next = entry.queue.shift();
    if (next) {
      entry.locked = true;
      next();
    }
  }
}

export class MetricAlertEvaluator {
  constructor(
    private readonly metricRepository: MetricRepository,
    private readonly alertService: AlertService,
    private readonly alertRuleRepository: AlertRuleRepository,
  ) {}

  private matchesCondition(
    metric: MetricEvent,
    config: MetricThresholdRuleConfig,
  ): boolean {
    switch (config.operator) {
      case ">":
        return metric.value > config.threshold;
      case ">=":
        return metric.value >= config.threshold;
      case "<":
        return metric.value < config.threshold;
      case "<=":
        return metric.value <= config.threshold;
    }
  }

  private async evaluateRule(
    rule: AlertRule,
    config: MetricThresholdRuleConfig,
    now: Date,
  ): Promise<void> {
    const from = new Date(now.getTime() - config.windowMinutes * 60 * 1000);

    const metricsResult = await this.metricRepository.findForAlertEvaluation(
      rule.applicationId,
      config.metricName,
      config.service,
      from.toISOString(),
      now.toISOString(),
    );

    const metrics = metricsResult.data;
    const triggered = metrics.some((metric) =>
      this.matchesCondition(metric, config),
    );

    if (!triggered) {
      return;
    }

    let lastError: unknown;

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        // Serialize per-rule evaluation with an in-memory mutex.
        await withRuleLock(rule.id, async () => {
          const existingAlert = await this.alertService.findActiveByRuleId(
            rule.id,
          );

          if (existingAlert) {
            return;
          }

          try {
            await this.alertService.create({
              ruleId: rule.id,
              applicationId: rule.applicationId,
              title: rule.name,
              message: `${config.metricName} exceeded threshold ${config.threshold}`,
              service: config.service,
              startedAt: now.toISOString(),
            });
          } catch (error) {
            // A concurrent evaluation or replay may have already created an
            // active alert for this rule. The partial unique index on
            // alerts(rule_id) WHERE status IN ('firing', 'acknowledged')
            // prevents duplicates at the database level; treat the unique
            // violation as idempotent and re-check for an existing alert.
            if (
              error instanceof Error &&
              error.message.includes(UNIQUE_VIOLATION_CODE)
            ) {
              const rechecked = await this.alertService.findActiveByRuleId(
                rule.id,
              );
              if (rechecked) {
                return;
              }
            }
            throw error;
          }
        });
        return;
      } catch (error) {
        lastError = error;

        if (
          attempt < MAX_RETRIES - 1 &&
          error instanceof Error &&
          isRetryableError(error)
        ) {
          await new Promise((resolve) =>
            setTimeout(resolve, RETRY_BASE_MS * 2 ** attempt),
          );
          continue;
        }
        throw error;
      }
    }

    throw lastError;
  }

  async evaluate(
    metric: ApplicationTelemetry<MetricEvent>,
    now: Date = new Date(),
  ): Promise<void> {
    const rules = await this.alertRuleRepository.findEnabled(
      metric.applicationId,
    );

    const metricRules = rules.filter(
      (rule) => rule.type === "metric_threshold",
    );

    for (const rule of metricRules) {
      const config = rule.config as MetricThresholdRuleConfig;

      if (
        config.metricName !== metric.name ||
        config.service !== metric.service
      ) {
        continue;
      }

      await this.evaluateRule(rule, config, now);
    }
  }
}
