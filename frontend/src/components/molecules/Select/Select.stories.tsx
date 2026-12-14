import type { Meta, StoryObj } from "@storybook/react";
import { Select } from "./Select";

const meta: Meta<typeof Select> = {
  title: "Molecules/Select",
  component: Select,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Select>;

const options = [
  { value: "a", label: "Option A" },
  { value: "b", label: "Option B" },
  { value: "c", label: "Option C" },
];

const groupedOptions = [
  { value: "g1a", label: "Group 1 - A", group: "Group 1" },
  { value: "g1b", label: "Group 1 - B", group: "Group 1" },
  { value: "g2a", label: "Group 2 - A", group: "Group 2" },
  { value: "g2b", label: "Group 2 - B", group: "Group 2" },
];

export const Default: Story = {
  args: { options, placeholder: "Select an option" },
};

export const Single: Story = {
  args: { options, mode: "single", value: "a" },
};

export const Multi: Story = {
  args: { options, mode: "multi", value: ["a", "b"] },
};

export const Searchable: Story = {
  args: { options, searchable: true, placeholder: "Search options..." },
};

export const Disabled: Story = {
  args: { options, disabled: true },
};

export const Grouped: Story = {
  args: { options: groupedOptions, placeholder: "Select grouped option" },
};