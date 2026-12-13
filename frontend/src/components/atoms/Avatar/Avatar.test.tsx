import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render } from "@testing-library/react";
import { Avatar } from "./Avatar";

describe("Avatar", () => {
  it("renders image with src", () => {
    const { container } = render(
      <Avatar src="https://example.com/avatar.jpg" alt="User" />
    );
    const img = container.querySelector("img")!;
    assert.equal(img.getAttribute("src"), "https://example.com/avatar.jpg");
    assert.equal(img.getAttribute("alt"), "User");
  });

  it("renders without image when no src", () => {
    const { container } = render(<Avatar alt="No image" />);
    const img = container.querySelector("img");
    assert.equal(img, null);
  });

  it("renders small size", () => {
    const { container } = render(
      <Avatar src="https://example.com/a.jpg" alt="Small" size="sm" />
    );
    const img = container.querySelector("img")!;
    assert.ok(img.style.width.includes("16px"));
    assert.ok(img.style.height.includes("16px"));
  });

  it("renders medium size by default", () => {
    const { container } = render(
      <Avatar src="https://example.com/a.jpg" alt="Medium" />
    );
    const img = container.querySelector("img")!;
    assert.ok(img.style.width.includes("24px"));
    assert.ok(img.style.height.includes("24px"));
  });

  it("renders large size", () => {
    const { container } = render(
      <Avatar src="https://example.com/a.jpg" alt="Large" size="lg" />
    );
    const img = container.querySelector("img")!;
    assert.ok(img.style.width.includes("40px"));
    assert.ok(img.style.height.includes("40px"));
  });

  it("renders online status indicator", () => {
    const { container } = render(
      <Avatar src="https://example.com/a.jpg" alt="Online" status="online" />
    );
    const status = container.querySelector("[aria-label='online']");
    assert.ok(status);
    assert.ok((status as HTMLElement).style.backgroundColor.includes("#047857"));
  });

  it("renders offline status indicator", () => {
    const { container } = render(
      <Avatar src="https://example.com/a.jpg" alt="Offline" status="offline" />
    );
    const status = container.querySelector("[aria-label='offline']");
    assert.ok(status);
    assert.ok((status as HTMLElement).style.backgroundColor.includes("#475569"));
  });

  it("renders busy status indicator", () => {
    const { container } = render(
      <Avatar src="https://example.com/a.jpg" alt="Busy" status="busy" />
    );
    const status = container.querySelector("[aria-label='busy']");
    assert.ok(status);
    assert.ok((status as HTMLElement).style.backgroundColor.includes("#b91c1c"));
  });
});
