import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render } from "@testing-library/react";
import { Badge } from "./Badge";

describe("Badge", () => {
  it("renders children", () => {
    const { container } = render(<Badge>Badge</Badge>);
    assert.ok(container.textContent.includes("Badge"));
  });

  it("renders default variant", () => {
    const { container } = render(
      <Badge variant="default">Default</Badge>
    );
    const badge = container.querySelector("span")!;
    assert.ok(badge.style.backgroundColor.includes("#f1f5f9"));
    assert.ok(badge.style.color.includes("#0f172a"));
  });

  it("renders secondary variant", () => {
    const { container } = render(
      <Badge variant="secondary">Secondary</Badge>
    );
    const badge = container.querySelector("span")!;
    assert.ok(badge.style.backgroundColor.includes("#ffffff"));
    assert.ok(badge.style.color.includes("#0f172a"));
  });

  it("renders destructive variant", () => {
    const { container } = render(
      <Badge variant="destructive">Destructive</Badge>
    );
    const badge = container.querySelector("span")!;
    assert.ok(badge.style.backgroundColor.includes("#fef2f2"));
    assert.ok(badge.style.color.includes("#b91c1c"));
  });

  it("renders outline variant", () => {
    const { container } = render(
      <Badge variant="outline">Outline</Badge>
    );
    const badge = container.querySelector("span")!;
    assert.equal(badge.style.backgroundColor, "transparent");
    assert.ok(badge.style.borderColor.includes("#e2e8f0"));
  });

  it("renders small size", () => {
    const { container } = render(
      <Badge size="sm">Small</Badge>
    );
    const badge = container.querySelector("span")!;
    assert.ok(badge.style.fontSize.includes("11px"));
  });

  it("renders large size", () => {
    const { container } = render(
      <Badge size="lg">Large</Badge>
    );
    const badge = container.querySelector("span")!;
    assert.ok(badge.style.fontSize.includes("14px"));
  });

  it("applies className", () => {
    const { container } = render(
      <Badge className="custom-badge">Custom</Badge>
    );
    const badge = container.querySelector("span")!;
    assert.ok(badge.className.includes("custom-badge"));
  });
});
