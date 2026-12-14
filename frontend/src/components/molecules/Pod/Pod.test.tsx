import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render } from "@testing-library/react";
import { Pod } from "./Pod";

describe("Pod", () => {
  it("renders service name", () => {
    const { container } = render(<Pod name="investigation-engine-api" status="running" />);
    assert.ok(container.textContent.includes("investigation-engine-api"));
  });

  it("renders status badge", () => {
    const { container } = render(<Pod name="app" status="running" />);
    const status = container.querySelector("span");
    assert.ok(status);
  });
});