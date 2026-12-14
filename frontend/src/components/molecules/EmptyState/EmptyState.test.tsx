import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render } from "@testing-library/react";
import { EmptyState } from "./EmptyState";

describe("EmptyState", () => {
  it("renders title and description", () => {
    const { container } = render(
      <EmptyState title="No results" description="Try again." />
    );
    assert.ok(container.textContent.includes("No results"));
    assert.ok(container.textContent.includes("Try again."));
  });

  it("renders icon", () => {
    const { container } = render(
      <EmptyState icon={<span>📭</span>} title="Empty" />
    );
    const icon = container.querySelector("span");
    assert.ok(icon);
    assert.ok(icon?.textContent.includes("📭"));
  });

  it("renders action", () => {
    const { container } = render(
      <EmptyState title="Empty" action={<button>Refresh</button>} />
    );
    assert.ok(container.querySelector("button"));
  });

  it("renders without title", () => {
    const { container } = render(<EmptyState description="No data." />);
    assert.ok(container.textContent.includes("No data."));
  });
});