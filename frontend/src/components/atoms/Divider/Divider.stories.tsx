import type { Meta, StoryObj } from "@storybook/react";
import { Divider } from "./Divider";

const meta: Meta<typeof Divider> = {
  title: "Atoms/Divider",
  component: Divider,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Divider>;

export const Horizontal: Story = {
  args: {
    orientation: "horizontal",
    variant: "default",
  },
};

export const Vertical: Story = {
  args: {
    orientation: "vertical",
    variant: "default",
  },
};

export const Muted: Story = {
  args: {
    orientation: "horizontal",
    variant: "muted",
  },
};

export const AllVariants: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      <Divider orientation="horizontal" variant="default" />
      <Divider orientation="horizontal" variant="muted" />
      <div style={{ display: "flex", height: "100px", alignItems: "center" }}>
        <span>Left</span>
        <Divider orientation="vertical" variant="default" />
        <span>Right</span>
      </div>
    </div>
  ),
};
