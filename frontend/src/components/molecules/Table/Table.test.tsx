import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render } from "@testing-library/react";
import { Table } from "./Table";

describe("Table", () => {
  const columns = [
    { key: "name", label: "Name" },
    { key: "status", label: "Status" },
  ];
  const data = [
    { id: 1, name: "api-server", status: "healthy" },
    { id: 2, name: "worker-1", status: "firing" },
  ];

  it("renders table with data", () => {
    const { container } = render(<Table columns={columns} data={data} />);
    assert.ok(container.querySelector("table"));
    assert.ok(container.textContent.includes("api-server"));
    assert.ok(container.textContent.includes("worker-1"));
  });

  it("renders loading state", () => {
    const { container } = render(<Table columns={columns} data={[]} loading />);
    assert.ok(container.textContent.includes("Loading"));
  });

  it("renders empty state", () => {
    const { container } = render(<Table columns={columns} data={[]} empty />);
    assert.ok(container.textContent.includes("No data available"));
  });

  it("renders row selection", () => {
    const { container } = render(<Table columns={columns} data={data} rowSelection="single" />);
    const checkboxes = container.querySelectorAll('input[type="checkbox"]');
    assert.equal(checkboxes.length, data.length);
  });

  it("calls onSort when sortable column clicked", () => {
    let sortKey: string | undefined;
    const { container } = render(
      <Table columns={[{ key: "name", label: "Name", sortable: true }]} data={data} onSort={(k) => { sortKey = k; }} />
    );
    const th = container.querySelector("th")!;
    th.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    assert.equal(sortKey, "name");
  });
});