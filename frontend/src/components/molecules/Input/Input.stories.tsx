import type { Meta, StoryObj } from "@storybook/react";
import { Input } from "./Input";

const meta: Meta<typeof Input> = {
  title: "Molecules/Input",
  component: Input,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {
  args: { label: "Email", placeholder: "Enter your email" },
};

export const WithError: Story = {
  args: { label: "Email", placeholder: "Enter your email", error: "Invalid email address" },
};

export const Disabled: Story = {
  args: { label: "Disabled Input", disabled: true },
};

export const Required: Story = {
  args: { label: "Required Field", required: true },
};
