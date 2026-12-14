import type { Meta, StoryObj } from "@storybook/react";
import { Breadcrumb } from "./Breadcrumb";

const meta: Meta<typeof Breadcrumb> = {
  title: "Molecules/Breadcrumb",
  component: Breadcrumb,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Breadcrumb>;

const items = [
  { label: "Home", href: "/" },
  { label: "Investigations", href: "/investigations" },
  { label: "Alert Details", href: "/investigations/123" },
];

export const Default: Story = {
  args: { items },
};

export const WithCustomSeparator: Story = {
  args: { items, separator: ">" },
};

export const SingleItem: Story = {
  args: { items: [{ label: "Home", href: "/" }] },
};

export const WithOnClick: Story = {
  args: {
    items: [
      { label: "Home", onClick: () => console.log("Home clicked") },
      { label: "Current" },
    ],
  },
};