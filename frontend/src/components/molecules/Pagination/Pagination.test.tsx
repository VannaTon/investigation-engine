import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render } from "@testing-library/react";
import { Pagination } from "./Pagination";

describe("Pagination", () => {
  it("renders pagination", () => {
    const { container } = render(<Pagination currentPage={1} totalPages={5} />);
    assert.ok(container.querySelector("nav"));
  });

  it("shows current page", () => {
    const { container } = render(<Pagination currentPage={3} totalPages={10} />);
    assert.ok(container.textContent.includes("3"));
  });
});
