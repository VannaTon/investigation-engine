import assert from "node:assert/strict";
import test from "node:test";
import { AlertRuleInputError } from "../services/alert-rule-input.js";
import { parseMetricRuleConfig } from "../services/alert-rule-input.js";

const baseConfig = {
  service: "checkout-service",
  metricName: "checkout.queue.depth",
  operator: ">",
  threshold: 100,
  windowMinutes: 5,
  recoveryWindowMinutes: 3,
  stalenessMinutes: 1,
};

test("minutes() rejects windowMinutes above 43,200 (30 days) with 400", () => {
  assert.throws(
    () => parseMetricRuleConfig({ ...baseConfig, windowMinutes: 43201 }),
    AlertRuleInputError,
  );
});

test("minutes() accepts windowMinutes at exactly 43,200 (30 days)", () => {
  const result = parseMetricRuleConfig({ ...baseConfig, windowMinutes: 43200 });
  assert.equal(result.windowMinutes, 43200);
});

test("minutes() rejects stalenessMinutes above 1,440 (1 day) with 400", () => {
  assert.throws(
    () => parseMetricRuleConfig({ ...baseConfig, stalenessMinutes: 2000 }),
    AlertRuleInputError,
  );
});

test("minutes() accepts stalenessMinutes at exactly 1,440 (1 day)", () => {
  const result = parseMetricRuleConfig({ ...baseConfig, stalenessMinutes: 1440 });
  assert.equal(result.stalenessMinutes, 1440);
});

test("minutes() rejects recoveryWindowMinutes above 43,200 (30 days) with 400", () => {
  assert.throws(
    () => parseMetricRuleConfig({ ...baseConfig, recoveryWindowMinutes: 43201 }),
    AlertRuleInputError,
  );
});

test("minutes() accepts recoveryWindowMinutes at exactly 43,200 (30 days)", () => {
  const result = parseMetricRuleConfig({ ...baseConfig, recoveryWindowMinutes: 43200 });
  assert.equal(result.recoveryWindowMinutes, 43200);
});

test("minutes() rejects zero and negative values for all three fields", () => {
  for (const field of ["windowMinutes", "recoveryWindowMinutes", "stalenessMinutes"]) {
    for (const bad of [0, -1, -100]) {
      assert.throws(
        () => parseMetricRuleConfig({ ...baseConfig, [field]: bad }),
        AlertRuleInputError,
      );
    }
  }
});

test("minutes() rejects non-finite and non-numeric values for all three fields", () => {
  for (const field of ["windowMinutes", "recoveryWindowMinutes", "stalenessMinutes"]) {
    for (const bad of ["5", null, true, [], {}, Infinity, NaN]) {
      assert.throws(
        () => parseMetricRuleConfig({ ...baseConfig, [field]: bad }),
        AlertRuleInputError,
      );
    }
  }
});

test("minutes() error message includes the valid range and label", () => {
  try {
    parseMetricRuleConfig({ ...baseConfig, windowMinutes: 43201 });
    assert.fail("expected AlertRuleInputError");
  } catch (error) {
    assert.ok(error instanceof AlertRuleInputError);
    assert.equal(error.statusCode, 400);
    assert.match(error.message, /Lookback minutes/);
    assert.match(error.message, /between 1 and 43200 minutes/);
  }
});
