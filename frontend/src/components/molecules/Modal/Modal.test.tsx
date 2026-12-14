import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render } from "@testing-library/react";
import { Modal } from "./Modal";

describe("Modal", () => {
  it("renders when open", () => {
    const { container } = render(
      <Modal isOpen title="Test" onClose={() => {}}>
        Content
      </Modal>
    );
    assert.ok(container.querySelector("[role='dialog']"));
    assert.ok(container.textContent.includes("Test"));
    assert.ok(container.textContent.includes("Content"));
  });

  it("does not render when closed", () => {
    const { container } = render(
      <Modal isOpen={false} title="Test" onClose={() => {}}>
        Content
      </Modal>
    );
    assert.equal(container.querySelector("[role='dialog']"), null);
  });

  it("renders title", () => {
    const { container } = render(
      <Modal isOpen title="My Modal" onClose={() => {}}>
        Content
      </Modal>
    );
    const title = container.querySelector("h3");
    assert.ok(title);
    assert.equal(title?.textContent, "My Modal");
  });

  it("supports sizes", () => {
    const { container } = render(
      <Modal isOpen size="sm" title="Small" onClose={() => {}}>
        Content
      </Modal>
    );
    const dialog = container.querySelector("[role='dialog']");
    assert.ok(dialog);
  });
});