import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render, fireEvent } from "@testing-library/react";
import { Checkbox } from "./Checkbox";

describe("Checkbox", () => {
  it("renders label", () => {
    const { container } = render(<Checkbox label="Agree" />);
    assert.ok(container.textContent.includes("Agree"));
  });

  it("renders unchecked by default", () => {
    const { container } = render(<Checkbox label="Test" />);
    const input = container.querySelector("input")!;
    assert.equal(input.checked, false);
  });

  it("renders checked when checked prop is true", () => {
    const { container } = render(<Checkbox label="Test" checked />);
    const input = container.querySelector("input")!;
    assert.equal(input.checked, true);
  });

  it("disables checkbox", () => {
    const { container } = render(<Checkbox label="Test" disabled />);
    const input = container.querySelector("input")!;
    assert.equal(input.disabled, true);
  });

  it("calls onChange when clicked", () => {
    const { container } = render(<Checkbox label="Test" />);
    const input = container.querySelector("input")!;
    fireEvent.click(input);
    assert.equal(input.checked, true);
  });

  it("calls onChange handler with checked value", () => {
    let receivedValue: boolean | undefined;
    const { container } = render(
      <Checkbox label="Test" onChange={(checked) => { receivedValue = checked; }} />
    );
    const input = container.querySelector("input")!;
    fireEvent.click(input);
    assert.equal(receivedValue, true);
  });
});
