import assert from "node:assert/strict";
import test from "node:test";
import { TraceQueryService } from "../services/trace-query.service.js";
import { TraceTreeService } from "../services/trace-tree.service.js";
import { InvestigationFindingService } from "../services/investigation-finding.service.js";
import { InvestigationSeverityService } from "../services/investigation-severity.service.js";
import type { Span } from "../types/span.js";
import type { TraceNode } from "../types/trace-tree.js";
import type { SpanRepository } from "../repository/span.repository.js";

function makeSpan(
  spanId: string,
  parentSpanId?: string,
  traceId = "trace-1",
  status: "ok" | "error" = "ok",
): Span & { applicationId: string } {
  return {
    applicationId: "app-1",
    spanId,
    traceId,
    service: "svc",
    operation: "GET",
    ...(parentSpanId !== undefined && { parentSpanId }),
    startTime: "2026-01-01T00:00:00.000Z",
    endTime: "2026-01-01T00:00:01.000Z",
    durationMs: 1000,
    status,
  };
}

function buildRepository(tracesById: Map<string, Span[]>): SpanRepository {
  return {
    findByTraceId: async (_applicationId: string, traceId: string) =>
      tracesById.get(traceId) ?? [],
  } as unknown as SpanRepository;
}

function countAllNodes(tree: TraceNode[]): number {
  let count = 0;
  const visit = (node: TraceNode) => {
    count++;
    for (const child of node.children) visit(child);
  };
  for (const root of tree) visit(root);
  return count;
}

function buildTreeSpans(traceId: string, errorSpanId?: string): Span[] {
  return [
    makeSpan("root", undefined, traceId),
    makeSpan("child-1", "root", traceId),
    makeSpan("child-2", "root", traceId),
    makeSpan("grandchild-1", "child-1", traceId, errorSpanId === "grandchild-1" ? "error" : "ok"),
    makeSpan("grandchild-2", "child-2", traceId),
  ];
}

// --------------------------------------------------
// AC1: findMany returns TraceNode[][] with one tree per trace ID
// --------------------------------------------------
test("AC1: findMany returns TraceNode[][] with one tree per trace ID (2 traces, 5 spans each)", async () => {
  const tracesById = new Map([
    ["trace-1", buildTreeSpans("trace-1")],
    ["trace-2", buildTreeSpans("trace-2")],
  ]);

  const service = new TraceQueryService(
    buildRepository(tracesById),
    new TraceTreeService(),
  );

  const result = await service.findMany("app-1", ["trace-1", "trace-2"]);

  // R1: returns TraceNode[][] with 2 elements (one tree per trace ID)
  assert.equal(result.length, 2);

  // Each element is a tree (array of root nodes) for its trace
  assert.equal(result[0]!.length, 1);
  assert.equal(result[1]!.length, 1);

  // Each tree contains all 5 spans in tree structure (not flattened)
  assert.equal(countAllNodes(result[0]!), 5);
  assert.equal(countAllNodes(result[1]!), 5);

  // Tree boundaries preserved: each tree has its own root
  assert.equal(result[0]![0]!.spanId, "root");
  assert.equal(result[0]![0]!.traceId, "trace-1");
  assert.equal(result[1]![0]!.spanId, "root");
  assert.equal(result[1]![0]!.traceId, "trace-2");

  // Parent-child structure intact within each tree
  assert.equal(result[0]![0]!.children.length, 2);
  assert.equal(result[0]![0]!.children[0]!.spanId, "child-1");
  assert.equal(result[0]![0]!.children[0]!.children.length, 1);
  assert.equal(result[0]![0]!.children[0]!.children[0]!.spanId, "grandchild-1");
});

// --------------------------------------------------
// AC2: findMany output can be flattened and walked by tree-consuming logic
// (e.g. collectServices, createTraceFindings recurse through all trace trees)
// --------------------------------------------------
test("AC2: findMany output flattens to TraceNode[] with all spans reachable via children recursion", async () => {
  const tracesById = new Map([
    ["trace-1", buildTreeSpans("trace-1")],
    ["trace-2", buildTreeSpans("trace-2")],
  ]);

  const service = new TraceQueryService(
    buildRepository(tracesById),
    new TraceTreeService(),
  );

  const result = await service.findMany("app-1", ["trace-1", "trace-2"]);

  // Flatten array of trees into a flat list of root nodes (what consumers expect)
  const flatTraces: TraceNode[] = result.flat();

  // All 10 spans across both traces are reachable through children recursion
  assert.equal(countAllNodes(flatTraces), 10);

  // Both trace IDs represented
  const traceIds = new Set(flatTraces.map((n) => n.traceId));
  assert.deepEqual([...traceIds], ["trace-1", "trace-2"]);
});

// --------------------------------------------------
// AC3: createTraceFindings finds trace errors in all trees
// --------------------------------------------------
test("AC3: createTraceFindings finds trace errors in all trees from findMany output", async () => {
  const trace1Spans: Span[] = [
    { spanId: "root", traceId: "trace-1", service: "svc", operation: "GET", startTime: "2026-01-01T00:00:00.000Z", endTime: "2026-01-01T00:00:01.000Z", durationMs: 1000, status: "ok" },
    { spanId: "child-1", traceId: "trace-1", service: "svc", operation: "GET", parentSpanId: "root", startTime: "2026-01-01T00:00:00.000Z", endTime: "2026-01-01T00:00:01.000Z", durationMs: 1000, status: "ok" },
    { spanId: "child-2", traceId: "trace-1", service: "svc", operation: "GET", parentSpanId: "root", startTime: "2026-01-01T00:00:00.000Z", endTime: "2026-01-01T00:00:01.000Z", durationMs: 1000, status: "ok" },
    { spanId: "grandchild-1", traceId: "trace-1", service: "svc", operation: "GET", parentSpanId: "child-1", startTime: "2026-01-01T00:00:00.000Z", endTime: "2026-01-01T00:00:01.000Z", durationMs: 1000, status: "error" },
    { spanId: "grandchild-2", traceId: "trace-1", service: "svc", operation: "GET", parentSpanId: "child-2", startTime: "2026-01-01T00:00:00.000Z", endTime: "2026-01-01T00:00:01.000Z", durationMs: 1000, status: "ok" },
  ];
  const trace2Spans: Span[] = [
    { spanId: "root", traceId: "trace-2", service: "svc", operation: "GET", startTime: "2026-01-01T00:00:00.000Z", endTime: "2026-01-01T00:00:01.000Z", durationMs: 1000, status: "ok" },
    { spanId: "child-1", traceId: "trace-2", service: "svc", operation: "GET", parentSpanId: "root", startTime: "2026-01-01T00:00:00.000Z", endTime: "2026-01-01T00:00:01.000Z", durationMs: 1000, status: "ok" },
    { spanId: "child-2", traceId: "trace-2", service: "svc", operation: "GET", parentSpanId: "root", startTime: "2026-01-01T00:00:00.000Z", endTime: "2026-01-01T00:00:01.000Z", durationMs: 1000, status: "ok" },
    { spanId: "grandchild-1", traceId: "trace-2", service: "svc", operation: "GET", parentSpanId: "child-1", startTime: "2026-01-01T00:00:00.000Z", endTime: "2026-01-01T00:00:01.000Z", durationMs: 1000, status: "ok" },
    { spanId: "grandchild-2", traceId: "trace-2", service: "svc", operation: "GET", parentSpanId: "child-2", startTime: "2026-01-01T00:00:00.000Z", endTime: "2026-01-01T00:00:01.000Z", durationMs: 1000, status: "error" },
  ];

  const tracesById = new Map([["trace-1", trace1Spans], ["trace-2", trace2Spans]]);

  const service = new TraceQueryService(
    buildRepository(tracesById),
    new TraceTreeService(),
  );

  const result = await service.findMany("app-1", ["trace-1", "trace-2"]);

  // Flatten array of trees for consumption by createTraceFindings
  const flatTraces: TraceNode[] = result.flat();

  const findingService = new InvestigationFindingService(
    new InvestigationSeverityService(),
  );
  const findings = findingService.createTraceFindings(flatTraces);

  // One error finding per trace (2 total), errors found deep in each tree
  assert.equal(findings.length, 2);
  assert.ok(
    findings.some((f) => f.spanId === "grandchild-1" && f.traceId === "trace-1"),
    "error found in trace-1 grandchild-1",
  );
  assert.ok(
    findings.some((f) => f.spanId === "grandchild-2" && f.traceId === "trace-2"),
    "error found in trace-2 grandchild-2",
  );
  assert.deepEqual(
    findings.map((f) => f.type).sort(),
    ["trace_error", "trace_error"],
  );
});

console.log("trace-query.service tests passed.");
