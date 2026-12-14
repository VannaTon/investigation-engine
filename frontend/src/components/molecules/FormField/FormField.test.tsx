import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render } from "@testing-library/react";
import { FormField } from "./FormField";
import { Input } from "@/components/atoms/Input";

describe("FormField", () => {
  it("renders label", () => {
    const { container } = render(
      <FormField label="Email">
        <Input placeholder="Enter email" />
      </FormField>
    );
    assert.ok(container.textContent.includes("Email"));
  });

  it("renders error message", () => {
    const { container } = render(
      <FormField label="Email" error="Invalid">
        <Input placeholder="Enter email" />
      </FormField>
    );
    assert.ok(container.textContent.includes("Invalid"));
  });

  it("renders hint", () => {
    const { container } = render(
      <FormField label="Email" hint="We won't share">
        <Input placeholder="Enter email" />
      </FormField>
    );
    assert.ok(container.textContent.includes("We won't share"));
  });

  it("renders required indicator", () => {
    const { container } = render(
      <FormField label="Email" required>
        <Input placeholder="Enter email" />
      </FormField>
    );
    const label = container.querySelector("label")!;
    assert.ok(label.textContent.includes("*"));
  });

  it("renders children", () => {
    const { container } = render(
      <FormField label="Test">
        <Input placeholder="Test input" />
      </FormField>
    );
    assert.ok(container.querySelector("input"));
  });
});