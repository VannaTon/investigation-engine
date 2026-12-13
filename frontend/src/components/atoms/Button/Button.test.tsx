import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render } from "@testing-library/react";
import { Button } from "./Button";

describe("Button", () => {
  it("renders children", () => {
    const { container } = render(<Button>Click me</Button>);
    assert.ok(container.textContent.includes("Click me"));
  });

  it("renders primary variant", () => {
    const { container } = render(
      <Button variant="primary">Primary</Button>
    );
    const button = container.querySelector("button")!;
    assert.ok(button.style.backgroundColor.includes("#0f172a"));
    assert.ok(button.style.color.includes("#ffffff"));
  });

  it("renders secondary variant", () => {
    const { container } = render(
      <Button variant="secondary">Secondary</Button>
    );
    const button = container.querySelector("button")!;
    assert.ok(button.style.backgroundColor.includes("#ffffff"));
    assert.ok(button.style.color.includes("#0f172a"));
  });

  it("renders ghost variant", () => {
    const { container } = render(<Button variant="ghost">Ghost</Button>);
    const button = container.querySelector("button")!;
    assert.equal(button.style.backgroundColor, "transparent");
  });

  it("renders danger variant", () => {
    const { container } = render(
      <Button variant="danger">Danger</Button>
    );
    const button = container.querySelector("button")!;
    assert.ok(button.style.backgroundColor.includes("#fef2f2"));
    assert.ok(button.style.color.includes("#b91c1c"));
  });

  it("renders small size", () => {
    const { container } = render(
      <Button size="sm">Small</Button>
    );
    const button = container.querySelector("button")!;
    assert.ok(button.style.padding.includes("8px"));
  });

  it("renders large size", () => {
    const { container } = render(
      <Button size="lg">Large</Button>
    );
    const button = container.querySelector("button")!;
    assert.ok(button.style.padding.includes("16px"));
  });

  it("shows loading state", () => {
    const { container } = render(
      <Button loading>Loading</Button>
    );
    const button = container.querySelector("button")!;
    assert.equal(button.disabled, true);
    assert.ok(container.querySelector("svg"));
  });

  it("disables when disabled prop is set", () => {
    const { container } = render(
      <Button disabled>Disabled</Button>
    );
    const button = container.querySelector("button")!;
    assert.equal(button.disabled, true);
    assert.equal(button.getAttribute("aria-disabled"), "true");
  });

  it("applies className", () => {
    const { container } = render(
      <Button className="custom-button">Custom</Button>
    );
    const button = container.querySelector("button")!;
    assert.ok(button.className.includes("custom-button"));
  });
});
