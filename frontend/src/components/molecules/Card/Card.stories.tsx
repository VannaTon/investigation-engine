import type { Meta, StoryObj } from "@storybook/react";
import { Card } from "./Card";
import { Badge } from "@/components/atoms/Badge";

const meta: Meta<typeof Card> = {
  title: "Molecules/Card",
  component: Card,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Card>;

export const Default: Story = {
  args: { children: <p>Card content goes here</p> },
};

export const Elevated: Story = {
  args: { variant: "elevated", children: <p>Elevated card</p> },
};

export const Outlined: Story = {
  args: { variant: "outlined", children: <p>Outlined card</p> },
};

export const WithHeaderFooter: Story = {
  args: {
    variant: "elevated",
    header: <h3>Card Header</h3>,
    children: <p>Card content</p>,
    footer: <Badge variant="default">Status</Badge>,
  },
};