import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render } from "@testing-library/react";
import { Breadcrumb } from "./Breadcrumb";

describe("Breadcrumb", () => {
  const items = [
    { label: "Home", href: "/" },
    { label: "Investigations", href: "/investigations" },
    { label: "Current" },
  ];

  it("renders breadcrumb items", () => {
    const { container } = render(<Breadcrumb items={items} />);
    assert.ok(container.querySelector("nav"));
    assert.ok(container.textContent.includes("Home"));
    assert.ok(container.textContent.includes("Investigations"));
    assert.ok(container.textContent.includes("Current"));
  });

  it("renders separator", () => {
    const { container } = render(<Breadcrumb items={items} separator=">" />);
    assert.ok(container.textContent.includes(">"));
  });

  it("renders links for items with href", () => {
    const { container } = render(<Breadcrumb items={items} />);
    const links = container.querySelectorAll("a");
    assert.equal(links.length, 2);
  });

  it("marks last item as current", () => {
    const { container } = render(<Breadcrumb items={items} />);
    const lastItem = container.querySelectorAll("span, a")[container.querySelectorAll("span, a").length - 1];
    assert.equal(lastItem?.getAttribute("aria-current"), "page");
  });
});