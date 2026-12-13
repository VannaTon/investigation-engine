import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render } from "@testing-library/react";
import { Icon } from "./Icon";

describe("Icon", () => {
  it("renders svg element", () => {
    const { container } = render(<Icon name="CheckCircle" />);
    const svg = container.querySelector("svg")!;
    assert.ok(svg);
  });

  it("renders small size", () => {
    const { container } = render(
      <Icon name="CheckCircle" size="sm" />
    );
    const svg = container.querySelector("svg")!;
    assert.ok(svg.style.width.includes("16px"));
    assert.ok(svg.style.height.includes("16px"));
  });

  it("renders medium size by default", () => {
    const { container } = render(<Icon name="CheckCircle" />);
    const svg = container.querySelector("svg")!;
    assert.ok(svg.style.width.includes("24px"));
    assert.ok(svg.style.height.includes("24px"));
  });

  it("renders large size", () => {
    const { container } = render(
      <Icon name="CheckCircle" size="lg" />
    );
    const svg = container.querySelector("svg")!;
    assert.ok(svg.style.width.includes("32px"));
    assert.ok(svg.style.height.includes("32px"));
  });

  it("applies custom color", () => {
    const { container } = render(
      <Icon name="CheckCircle" size="md" color="#b91c1c" />
    );
    const svg = container.querySelector("svg")!;
    assert.ok(svg.style.color.includes("#b91c1c"));
  });

  it("applies default color when not specified", () => {
    const { container } = render(<Icon name="CheckCircle" size="md" />);
    const svg = container.querySelector("svg")!;
    assert.ok(svg.style.color.includes("#0f172a"));
  });
});
