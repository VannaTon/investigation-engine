import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render, fireEvent } from "@testing-library/react";
import { Input } from "./Input";

describe("Input", () => {
  it("renders label", () => {
    const { container } = render(<Input label="Email" />);
    assert.ok(container.textContent.includes("Email"));
  });

  it("renders error state", () => {
    const { container } = render(
      <Input label="Email" error="Invalid" />
    );
    const input = container.querySelector("input")!;
    assert.ok(input.style.color.includes("#b91c1c") || input.style.borderColor.includes("#b91c1c"));
  });

  it("renders disabled state", () => {
    const { container } = render(
      <Input label="Disabled" disabled />
    );
    const input = container.querySelector("input")!;
    assert.equal(input.disabled, true);
  });

  it("renders required field", () => {
    const { container } = render(
      <Input label="Required" required />
    );
    const label = container.querySelector("label")!;
    assert.ok(label.textContent.includes("*"));
  });

  it("calls onChange handler", () => {
    let receivedValue: string | undefined;
    const { container } = render(
      <Input label="Test" onChange={(e) => { receivedValue = e.target.value; }} />
    );
    const input = container.querySelector("input")!;
    fireEvent.input(input, { target: { value: "test" } });
    assert.equal(receivedValue, "test");
  });
});
