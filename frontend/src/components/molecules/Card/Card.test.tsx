import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render } from "@testing-library/react";
import { Card } from "./Card";

describe("Card", () => {
  it("renders children", () => {
    const { container } = render(<Card>Card content</Card>);
    assert.ok(container.textContent.includes("Card content"));
  });

  it("renders header and footer", () => {
    const { container } = render(
      <Card header={<h3>Header</h3>} footer={<span>Footer</span>}>
        Content
      </Card>
    );
    assert.ok(container.querySelector("h3"));
    assert.ok(container.querySelector("span"));
  });

  it("applies className", () => {
    const { container } = render(<Card className="custom-card">Test</Card>);
    const card = container.querySelector("div")!;
    assert.ok(card.className.includes("custom-card"));
  });
});
