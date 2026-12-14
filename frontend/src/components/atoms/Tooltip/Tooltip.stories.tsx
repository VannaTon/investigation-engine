import type { Meta, StoryObj } from "@storybook/react";
import { Tooltip } from "./Tooltip";

const meta: Meta<typeof Tooltip> = {
  title: "Atoms/Tooltip",
  component: Tooltip,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Tooltip>;

export const Default: Story = {
  args: {
    children: "Tooltip content",
    trigger: <button>Hover me</button>,
  },
};

export const Top: Story = {
  args: {
    placement: "top",
    children: "Tooltip on top",
    trigger: <button>Top</button>,
  },
};

export const Bottom: Story = {
  args: {
    placement: "bottom",
    children: "Tooltip on bottom",
    trigger: <button>Bottom</button>,
  },
};

export const Left: Story = {
  args: {
    placement: "left",
    children: "Tooltip on left",
    trigger: <button>Left</button>,
  },
};

export const Right: Story = {
  args: {
    placement: "right",
    children: "Tooltip on right",
    trigger: <button>Right</button>,
  },
};

export const Disabled: Story = {
  args: {
    children: "Disabled tooltip",
    trigger: <button disabled>Disabled</button>,
    disabled: true,
  },
};
