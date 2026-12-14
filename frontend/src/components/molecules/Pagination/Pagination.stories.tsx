import type { Meta, StoryObj } from "@storybook/react";
import { Pagination } from "./Pagination";

const meta: Meta<typeof Pagination> = {
  title: "Molecules/Pagination",
  component: Pagination,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Pagination>;

export const Default: Story = { args: { currentPage: 3, totalPages: 10 } };
export const Small: Story = { args: { currentPage: 1, totalPages: 5 } };
export const Large: Story = { args: { currentPage: 50, totalPages: 100 } };
