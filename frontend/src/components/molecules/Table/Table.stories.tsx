import type { Meta, StoryObj } from "@storybook/react";
import { Table } from "./Table";

const meta: Meta<typeof Table> = {
  title: "Molecules/Table",
  component: Table,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Table>;

const columns = [
  { key: "name", label: "Name" },
  { key: "status", label: "Status", sortable: true },
  { key: "app", label: "Application" },
];

const data = [
  { id: 1, name: "api-server", status: "healthy", app: "investigation-engine" },
  { id: 2, name: "worker-1", status: "firing", app: "collector" },
  { id: 3, name: "web-2", status: "healthy", app: "frontend" },
];

export const Default: Story = {
  args: { columns, data },
};

export const Loading: Story = {
  args: { columns, data: [], loading: true },
};

export const Empty: Story = {
  args: { columns, data: [], empty: true },
};

export const WithRowSelection: Story = {
  args: { columns, data, rowSelection: "single" },
};

export const Sortable: Story = {
  args: { columns, data, onSort: (key: string) => console.log("Sort by", key) },
};