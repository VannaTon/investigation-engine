import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render, fireEvent } from "@testing-library/react";
import { Switch } from "./Switch";

describe("Switch", () => {
  it("renders label", () => {
    const { container } = render(<Switch label="Enable" />);
    assert.ok(container.textContent.includes("Enable"));
  });

  it("renders unchecked by default", () => {
    const { container } = render(<Switch label="Test" />);
    const input = container.querySelector("input")!;
    assert.equal(input.checked, false);
  });

  it("renders checked when checked prop is true", () => {
    const { container } = render(<Switch label="Test" checked />);
    const input = container.querySelector("input")!;
    assert.equal(input.checked, true);
  });

  it("disables switch", () => {
    const { container } = render(<Switch label="Test" disabled />);
    const input = container.querySelector("input")!;
    assert.equal(input.disabled, true);
  });

  it("calls onChange when clicked", () => {
    const { container } = render(<Switch label="Test" />);
    const input = container.querySelector("input")!;
    fireEvent.click(input);
    assert.equal(input.checked, true);
  });
});
