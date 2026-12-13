import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render } from "@testing-library/react";
import { Divider } from "./Divider";

describe("Divider", () => {
  it("renders hr element", () => {
    const { container } = render(<Divider />);
    const hr = container.querySelector("hr")!;
    assert.ok(hr);
  });

  it("renders horizontal divider by default", () => {
    const { container } = render(<Divider orientation="horizontal" />);
    const hr = container.querySelector("hr")!;
    assert.ok(hr.style.width.includes("100%"));
    assert.ok(hr.style.height.includes("1px"));
  });

  it("renders vertical divider", () => {
    const { container } = render(<Divider orientation="vertical" />);
    const hr = container.querySelector("hr")!;
    assert.ok(hr.style.width.includes("1px"));
    assert.ok(hr.style.height.includes("auto"));
  });

  it("renders muted variant", () => {
    const { container } = render(<Divider variant="muted" />);
    const hr = container.querySelector("hr")!;
    assert.ok(hr.style.opacity.includes("0.5"));
  });

  it("applies className", () => {
    const { container } = render(
      <Divider className="custom-divider" />
    );
    const hr = container.querySelector("hr")!;
    assert.ok(hr.className.includes("custom-divider"));
  });
});
