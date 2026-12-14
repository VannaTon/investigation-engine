import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render } from "@testing-library/react";
import { SampleApp } from "./SampleApp";

describe("SampleApp", () => {
  it("renders title", () => {
    const { container } = render(<SampleApp title="My App">Content</SampleApp>);
    assert.ok(container.textContent.includes("My App"));
    assert.ok(container.textContent.includes("Content"));
  });
  it("renders children", () => {
    const { container } = render(<SampleApp>Just children</SampleApp>);
    assert.ok(container.textContent.includes("Just children"));
  });
});