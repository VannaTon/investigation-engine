import assert from "node:assert/strict";

import { InvestigationFindingService } from "../services/investigation-finding.service.js";
import type { LogEvent } from "../types/log-event.js";
import type { MetricEvent } from "../types/metric-event.js";
import type { TraceNode } from "../types/trace-tree.js";
import { InvestigationSeverityService } from "../services/investigation-severity.service.js";

// --------------------------------------------------
// Collision prevention: same millisecond metrics
// --------------------------------------------------
{
  const service = new InvestigationFindingService(
    new InvestigationSeverityService(),
  );

  const metrics: MetricEvent[] = [
    {
      timestamp: "2026-08-15T06:10:12.778Z",
      service: "auth-service",
      name: "cpu_usage",
      type: "gauge",
      value: 92.4,
      unit: "percent",
    },
    {
      timestamp: "2026-08-15T06:10:12.778Z",
      service: "auth-service",
      name: "cpu_usage",
      type: "gauge",
      value: 95.1,
      unit: "percent",
    },
  ];

  const findings = service.createMetricFindings(metrics, 80, "cpu_usage", ">");

  assert.equal(findings.length, 2);
  assert.notEqual(findings[0]!.id, findings[1]!.id);
  assert.ok(
    findings[0]!.id.endsWith(":0"),
    `Expected id to end with :0, got ${findings[0]!.id}`,
  );
  assert.ok(
    findings[1]!.id.endsWith(":1"),
    `Expected id to end with :1, got ${findings[1]!.id}`,
  );
}

// --------------------------------------------------
// Collision prevention: same millisecond logs
// --------------------------------------------------
{
  const service = new InvestigationFindingService(
    new InvestigationSeverityService(),
  );

  const logs: LogEvent[] = [
    {
      timestamp: "2026-08-15T06:10:12.778Z",
      service: "auth-service",
      level: "error",
      message: "Downstream lookup failed",
      traceId: "trace-1",
      spanId: "span-1",
    },
    {
      timestamp: "2026-08-15T06:10:12.778Z",
      service: "auth-service",
      level: "error",
      message: "Downstream lookup failed again",
      traceId: "trace-1",
      spanId: "span-1",
    },
  ];

  const findings = service.createLogFindings(logs);

  assert.equal(findings.length, 2);
  assert.notEqual(findings[0]!.id, findings[1]!.id);
  assert.ok(
    findings[0]!.id.endsWith(":0"),
    `Expected id to end with :0, got ${findings[0]!.id}`,
  );
  assert.ok(
    findings[1]!.id.endsWith(":1"),
    `Expected id to end with :1, got ${findings[1]!.id}`,
  );
}

// --------------------------------------------------
// Deterministic: same input produces same IDs
// --------------------------------------------------
{
  const service = new InvestigationFindingService(
    new InvestigationSeverityService(),
  );

  const metrics: MetricEvent[] = [
    {
      timestamp: "2026-08-15T06:10:12.778Z",
      service: "auth-service",
      name: "cpu_usage",
      type: "gauge",
      value: 92.4,
      unit: "percent",
    },
  ];

  const first = service.createMetricFindings(metrics, 80, "cpu_usage", ">");
  const second = service.createMetricFindings(metrics, 80, "cpu_usage", ">");

  assert.deepEqual(first.map((f) => f.id), second.map((f) => f.id));
}

// --------------------------------------------------
// Trace error findings get unique indices
// --------------------------------------------------
{
  const service = new InvestigationFindingService(
    new InvestigationSeverityService(),
  );

  const traces: TraceNode[] = [
    {
      traceId: "trace-1",
      spanId: "span-root",
      service: "auth-service",
      operation: "authenticate",
      startTime: "2026-08-15T06:10:00.000Z",
      endTime: "2026-08-15T06:10:00.500Z",
      durationMs: 500,
      status: "error",
      metadata: {},
      children: [
        {
          traceId: "trace-1",
          spanId: "span-child",
          parentSpanId: "span-root",
          service: "user-service",
          operation: "get_user",
          startTime: "2026-08-15T06:10:00.050Z",
          endTime: "2026-08-15T06:10:00.450Z",
          durationMs: 400,
          status: "error",
          metadata: {},
          children: [],
        },
      ],
    },
  ];

  const findings = service.createTraceFindings(traces);

  assert.equal(findings.length, 2);
  assert.notEqual(findings[0]!.id, findings[1]!.id);
  assert.ok(
    findings[0]!.id.endsWith(":0"),
    `Expected id to end with :0, got ${findings[0]!.id}`,
  );
  assert.ok(
    findings[1]!.id.endsWith(":1"),
    `Expected id to end with :1, got ${findings[1]!.id}`,
  );
}

console.log("Investigation finding ID collision tests passed.");
