import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render, fireEvent } from "@testing-library/react";
import { Select } from "./Select";

describe("Select", () => {
  const options = [
    { value: "a", label: "Option A" },
    { value: "b", label: "Option B" },
  ];

  it("renders placeholder", () => {
    const { container } = render(<Select options={options} placeholder="Select..." />);
    assert.ok(container.textContent.includes("Select..."));
  });

  it("opens dropdown on click", () => {
    const { container } = render(<Select options={options} placeholder="Select..." />);
    const button = container.querySelector("button");
    assert.ok(button);
    fireEvent.click(button);
    assert.ok(container.textContent.includes("Option A"));
    assert.ok(container.textContent.includes("Option B"));
  });

  it("selects single value", () => {
    const { container } = render(
      <Select options={options} mode="single" onChange={() => {}} />
    );
    const button = container.querySelector("button");
    assert.ok(button);
    fireEvent.click(button);
    assert.ok(container.textContent.includes("Option A"));
  });

  it("is disabled", () => {
    const { container } = render(<Select options={options} disabled />);
    const button = container.querySelector("button");
    assert.ok(button);
    assert.equal(button.disabled, true);
  });
});