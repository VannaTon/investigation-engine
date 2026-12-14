import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render, fireEvent } from "@testing-library/react";
import { Alert } from "./Alert";

describe("Alert", () => {
  it("renders title and message", () => {
    const { container } = render(<Alert variant="info" title="Title" message="Message" />);
    assert.ok(container.textContent.includes("Title"));
    assert.ok(container.textContent.includes("Message"));
  });

  it("renders info variant", () => {
    const { container } = render(<Alert variant="info" title="Info" message="Test" />);
    const alert = container.querySelector("[role='alert']");
    assert.ok(alert);
    const el = alert as HTMLElement;
    assert.ok(el.style.backgroundColor.includes("#eff6ff"));
  });

  it("renders error variant", () => {
    const { container } = render(<Alert variant="error" title="Error" message="Test" />);
    const alert = container.querySelector("[role='alert']");
    assert.ok(alert);
    const el = alert as HTMLElement;
    assert.ok(el.style.backgroundColor.includes("#fef2f2"));
  });

  it("is closable", () => {
    let closed = false;
    const { container } = render(<Alert closable onClose={() => { closed = true; }} />);
    const closeBtn = container.querySelector("button");
    assert.ok(closeBtn);
    fireEvent.click(closeBtn);
    assert.equal(closed, true);
  });
});