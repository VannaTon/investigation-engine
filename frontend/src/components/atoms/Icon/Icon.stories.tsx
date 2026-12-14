import type { Meta, StoryObj } from "@storybook/react";
import { Icon } from "./Icon";

const meta: Meta<typeof Icon> = {
  title: "Atoms/Icon",
  component: Icon,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Icon>;

export const Small: Story = {
  args: {
    name: "CheckCircle",
    size: "sm",
  },
};

export const Medium: Story = {
  args: {
    name: "CheckCircle",
    size: "md",
  },
};

export const Large: Story = {
  args: {
    name: "CheckCircle",
    size: "lg",
  },
};

export const WithColor: Story = {
  args: {
    name: "AlertCircle",
    size: "md",
    color: "#b91c1c",
  },
};

export const AllSizes: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
      <Icon name="CheckCircle" size="sm" />
      <Icon name="CheckCircle" size="md" />
      <Icon name="CheckCircle" size="lg" />
    </div>
  ),
};
