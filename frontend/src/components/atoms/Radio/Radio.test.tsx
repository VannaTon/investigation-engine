import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render, fireEvent } from "@testing-library/react";
import { Radio } from "./Radio";

describe("Radio", () => {
  it("renders label", () => {
    const { container } = render(<Radio label="Option" value="a" />);
    assert.ok(container.textContent.includes("Option"));
  });

  it("renders unchecked by default", () => {
    const { container } = render(<Radio label="Option" value="a" />);
    const input = container.querySelector("input")!;
    assert.equal(input.checked, false);
  });

  it("renders checked when checked prop is true", () => {
    const { container } = render(<Radio label="Option" value="a" checked />);
    const input = container.querySelector("input")!;
    assert.equal(input.checked, true);
  });

  it("disables radio", () => {
    const { container } = render(
      <Radio label="Disabled" value="b" disabled />
    );
    const input = container.querySelector("input")!;
    assert.equal(input.disabled, true);
  });

  it("calls onChange when clicked", () => {
    const { container } = render(<Radio label="Test" value="a" />);
    const input = container.querySelector("input")!;
    fireEvent.click(input);
    assert.equal(input.checked, true);
  });

  it("calls onChange handler with value", () => {
    let receivedValue: string | undefined;
    const { container } = render(
      <Radio label="Test" value="test-value" onChange={(v) => { receivedValue = v as string; }} />
    );
    const input = container.querySelector("input")!;
    fireEvent.click(input);
    assert.equal(receivedValue, "test-value");
  });
});
