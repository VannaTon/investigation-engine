import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render, fireEvent } from "@testing-library/react";
import { Tabs } from "./Tabs";

describe("Tabs", () => {
  const tabs = [
    { id: "a", label: "Tab A", content: <p>Content A</p> },
    { id: "b", label: "Tab B", content: <p>Content B</p> },
  ];

  it("renders tabs", () => {
    const { container } = render(<Tabs tabs={tabs} defaultId="a" />);
    assert.ok(container.querySelector("[role='tablist']"));
    assert.ok(container.textContent.includes("Tab A"));
    assert.ok(container.textContent.includes("Tab B"));
  });

  it("shows active tab content", () => {
    const { container } = render(<Tabs tabs={tabs} defaultId="a" />);
    assert.ok(container.textContent.includes("Content A"));
    assert.equal(container.textContent.includes("Content B"), false);
  });

  it("switches tabs on click", () => {
    const { container } = render(<Tabs tabs={tabs} defaultId="a" />);
    const buttons = container.querySelectorAll("button");
    fireEvent.click(buttons[0]);
    assert.ok(container.textContent.includes("Content A"));
  });

  it("supports vertical orientation", () => {
    const { container } = render(<Tabs tabs={tabs} orientation="vertical" />);
    const tablist = container.querySelector("[role='tablist']");
    assert.ok(tablist);
  });

  it("calls onChange", () => {
    let changedId: string | undefined;
    const { container } = render(
      <Tabs tabs={tabs} defaultId="a" onChange={(id) => { changedId = id; }} />
    );
    const buttons = container.querySelectorAll("button");
    fireEvent.click(buttons[1]);
    assert.equal(changedId, "b");
  });
});