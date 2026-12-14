import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render, fireEvent } from "@testing-library/react";
import { Tooltip } from "./Tooltip";

describe("Tooltip", () => {
  it("renders trigger", () => {
    const { container } = render(
      <Tooltip children="Tooltip text" trigger={<button>Trigger</button>} />
    );
    const button = container.querySelector("button")!;
    assert.ok(button.textContent.includes("Trigger"));
  });

  it("does not show tooltip initially", () => {
    const { container } = render(
      <Tooltip children="Tooltip text" trigger={<button>Trigger</button>} />
    );
    const tooltip = container.querySelector('[role="tooltip"]');
    assert.equal(tooltip, null);
  });

  it("shows tooltip on hover", () => {
    const { container } = render(
      <Tooltip children="Tooltip text" trigger={<button>Trigger</button>} />
    );
    const button = container.querySelector("button")!;
    fireEvent.mouseEnter(button);
    const tooltip = container.querySelector('[role="tooltip"]');
    assert.ok(tooltip);
    assert.ok(tooltip?.textContent.includes("Tooltip text"));
  });

  it("hides tooltip on mouse leave", () => {
    const { container } = render(
      <Tooltip children="Tooltip text" trigger={<button>Trigger</button>} />
    );
    const button = container.querySelector("button")!;
    fireEvent.mouseEnter(button);
    fireEvent.mouseLeave(button);
    const tooltip = container.querySelector('[role="tooltip"]');
    assert.equal(tooltip, null);
  });

  it("does not show tooltip when disabled", () => {
    const { container } = render(
      <Tooltip children="Tooltip" trigger={<button>Trigger</button>} disabled />
    );
    const button = container.querySelector("button")!;
    fireEvent.mouseEnter(button);
    const tooltip = container.querySelector('[role="tooltip"]');
    assert.equal(tooltip, null);
  });
});
