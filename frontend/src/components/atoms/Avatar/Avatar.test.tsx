import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render } from "@testing-library/react";
import { Avatar } from "./Avatar";

describe("Avatar", () => {
  it("renders image with src", () => {
    const { container } = render(
      <Avatar src="data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='100'%20height='100'%20viewBox='0%200%20100%20100'%3E%3Ccircle%20cx='50'%20cy='50'%20r='40'%20fill='%23CCC'/%3E%3Ccircle%20cx='50'%20cy='30'%20r='10'%20fill='%23999'/%3E%3C/svg%3E" alt="User" />
    );
    const img = container.querySelector("img")!;
    assert.equal(img.getAttribute("src"), "data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='100'%20height='100'%20viewBox='0%200%20100%20100'%3E%3Ccircle%20cx='50'%20cy='50'%20r='40'%20fill='%23CCC'/%3E%3Ccircle%20cx='50'%20cy='30'%20r='10'%20fill='%23999'/%3E%3C/svg%3E");
    assert.equal(img.getAttribute("alt"), "User");
  });

  it("renders without image when no src", () => {
    const { container } = render(<Avatar alt="No image" />);
    const img = container.querySelector("img");
    assert.equal(img, null);
  });

  it("renders small size", () => {
    const { container } = render(
      <Avatar src="data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='100'%20height='100'%20viewBox='0%200%20100%20100'%3E%3Ccircle%20cx='50'%20cy='50'%20r='40'%20fill='%23CCC'/%3E%3Ccircle%20cx='50'%20cy='30'%20r='10'%20fill='%23999'/%3E%3C/svg%3E" alt="Small" size="sm" />
    );
    const img = container.querySelector("img")!;
    assert.ok(img.style.width.includes("16px"));
    assert.ok(img.style.height.includes("16px"));
  });

  it("renders medium size by default", () => {
    const { container } = render(
      <Avatar src="data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='100'%20height='100'%20viewBox='0%200%20100%20100'%3E%3Ccircle%20cx='50'%20cy='50'%20r='40'%20fill='%23CCC'/%3E%3Ccircle%20cx='50'%20cy='30'%20r='10'%20fill='%23999'/%3E%3C/svg%3E" alt="Medium" />
    );
    const img = container.querySelector("img")!;
    assert.ok(img.style.width.includes("24px"));
    assert.ok(img.style.height.includes("24px"));
  });

  it("renders large size", () => {
    const { container } = render(
      <Avatar src="data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='100'%20height='100'%20viewBox='0%200%20100%20100'%3E%3Ccircle%20cx='50'%20cy='50'%20r='40'%20fill='%23CCC'/%3E%3Ccircle%20cx='50'%20cy='30'%20r='10'%20fill='%23999'/%3E%3C/svg%3E" alt="Large" size="lg" />
    );
    const img = container.querySelector("img")!;
    assert.ok(img.style.width.includes("40px"));
    assert.ok(img.style.height.includes("40px"));
  });

  it("renders online status indicator", () => {
    const { container } = render(
      <Avatar src="data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='100'%20height='100'%20viewBox='0%200%20100%20100'%3E%3Ccircle%20cx='50'%20cy='50'%20r='40'%20fill='%23CCC'/%3E%3Ccircle%20cx='50'%20cy='30'%20r='10'%20fill='%23999'/%3E%3C/svg%3E" alt="Online" status="online" />
    );
    const status = container.querySelector("[aria-label='online']");
    assert.ok(status);
    assert.ok((status as HTMLElement).style.backgroundColor.includes("#047857"));
  });

  it("renders offline status indicator", () => {
    const { container } = render(
      <Avatar src="data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='100'%20height='100'%20viewBox='0%200%20100%20100'%3E%3Ccircle%20cx='50'%20cy='50'%20r='40'%20fill='%23CCC'/%3E%3Ccircle%20cx='50'%20cy='30'%20r='10'%20fill='%23999'/%3E%3C/svg%3E" alt="Offline" status="offline" />
    );
    const status = container.querySelector("[aria-label='offline']");
    assert.ok(status);
    assert.ok((status as HTMLElement).style.backgroundColor.includes("#475569"));
  });

  it("renders busy status indicator", () => {
    const { container } = render(
      <Avatar src="data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='100'%20height='100'%20viewBox='0%200%20100%20100'%3E%3Ccircle%20cx='50'%20cy='50'%20r='40'%20fill='%23CCC'/%3E%3Ccircle%20cx='50'%20cy='30'%20r='10'%20fill='%23999'/%3E%3C/svg%3E" alt="Busy" status="busy" />
    );
    const status = container.querySelector("[aria-label='busy']");
    assert.ok(status);
    assert.ok((status as HTMLElement).style.backgroundColor.includes("#b91c1c"));
  });
});
