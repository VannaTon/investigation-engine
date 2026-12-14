import type { Meta, StoryObj } from "@storybook/react";
import { Pod } from "./Pod";

const meta: Meta<typeof Pod> = { title: "Molecules/Pod", component: Pod, parameters: { layout: "centered" }, tags: ["autodocs"] };

export default meta;
type Story = StoryObj<typeof Pod>;

export const Running: Story = { args: { name: "investigation-engine-api", namespace: "investigation-engine", node: "node-1", status: "running" } };
export const Pending: Story = { args: { name: "investigation-engine-api", namespace: "investigation-engine", node: "node-2", status: "pending" } };
export const Error: Story = { args: { name: "investigation-engine-api", namespace: "investigation-engine", node: "node-3", status: "error" } };