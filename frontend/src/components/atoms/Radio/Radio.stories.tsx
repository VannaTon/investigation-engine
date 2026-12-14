import type { Meta, StoryObj } from "@storybook/react";
import { Radio } from "./Radio";

const meta: Meta<typeof Radio> = {
  title: "Atoms/Radio",
  component: Radio,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Radio>;

export const Unchecked: Story = {
  args: {
    label: "Option A",
    value: "a",
  },
};

export const Checked: Story = {
  args: {
    label: "Option A",
    value: "a",
    checked: true,
  },
};

export const Disabled: Story = {
  args: {
    label: "Disabled",
    value: "b",
    disabled: true,
  },
};

export const WithName: Story = {
  args: {
    label: "Option",
    value: "opt",
    name: "radio-group",
  },
};
