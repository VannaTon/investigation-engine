import assert from "node:assert/strict";

import { TraceTreeService } from "../services/trace-tree.service.js";
import type { Span } from "../types/span.js";
import type { TraceNode } from "../types/trace-tree.js";

function span(
  spanId: string,
  parentSpanId?: string,
  service = "svc",
): Span {
  return {
    spanId,
    traceId: "trace-1",
    service,
    operation: "GET",
    ...(parentSpanId !== undefined && { parentSpanId }),
    startTime: "2026-01-01T00:00:00.000Z",
    endTime: "2026-01-01T00:00:01.000Z",
    durationMs: 1000,
    status: "ok",
  };
}

// --------------------------------------------------
// Case 1: Single root span with no parent
// --------------------------------------------------
{
  const spans = [span("root", undefined)];
  const tree = new TraceTreeService().build(spans);

  assert.deepEqual(tree.length, 1);
  assert.equal(tree[0]!.spanId, "root");
  assert.deepEqual(tree[0]!.children, []);
}

// --------------------------------------------------
// Case 2: Two-level tree (root + child)
// --------------------------------------------------
{
  const spans = [span("root", undefined), span("child", "root")];
  const tree = new TraceTreeService().build(spans);

  assert.equal(tree.length, 1);
  assert.equal(tree[0]!.spanId, "root");
  assert.equal(tree[0]!.children.length, 1);
  assert.equal(tree[0]!.children[0]!.spanId, "child");
}

// --------------------------------------------------
// Case 3: Multi-level tree (root -> child -> grandchild)
// --------------------------------------------------
{
  const spans = [
    span("root", undefined),
    span("child", "root"),
    span("grandchild", "child"),
  ];
  const tree = new TraceTreeService().build(spans);

  assert.equal(tree.length, 1);
  assert.equal(tree[0]!.spanId, "root");
  assert.equal(tree[0]!.children.length, 1);
  assert.equal(tree[0]!.children[0]!.spanId, "child");
  assert.equal(tree[0]!.children[0]!.children.length, 1);
  assert.equal(tree[0]!.children[0]!.children[0]!.spanId, "grandchild");
}

// --------------------------------------------------
// Case 4: Multiple root spans
// --------------------------------------------------
{
  const spans = [span("root1", undefined), span("root2", undefined)];
  const tree = new TraceTreeService().build(spans);

  assert.equal(tree.length, 2);
  assert.equal(tree[0]!.spanId, "root1");
  assert.equal(tree[1]!.spanId, "root2");
}

// --------------------------------------------------
// Case 5: Missing parent -> orphan promoted to root
// --------------------------------------------------
{
  const spans = [span("child", "missing-parent")];
  const tree = new TraceTreeService().build(spans);

  assert.equal(tree.length, 1);
  assert.equal(tree[0]!.spanId, "child");
  assert.equal(tree[0]!.parentSpanId, "missing-parent");
  assert.deepEqual(tree[0]!.children, []);
}

// --------------------------------------------------
// Case 6: Missing parent with descendants
// --------------------------------------------------
{
  const spans = [
    span("orphan", "missing-parent"),
    span("grandchild", "orphan"),
  ];
  const tree = new TraceTreeService().build(spans);

  assert.equal(tree.length, 1);
  assert.equal(tree[0]!.spanId, "orphan");
  assert.equal(tree[0]!.parentSpanId, "missing-parent");
  assert.equal(tree[0]!.children.length, 1);
  assert.equal(tree[0]!.children[0]!.spanId, "grandchild");
}

// --------------------------------------------------
// Case 7: Empty span array
// --------------------------------------------------
{
  const tree = new TraceTreeService().build([]);
  assert.deepEqual(tree, []);
}

console.log("TraceTreeService tests passed.");
