import type { Meta, StoryObj } from "@storybook/react";
import { Input } from "./Input";

const meta: Meta<typeof Input> = {
  title: "Atoms/Input",
  component: Input,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {
  args: {
    label: "Email",
    placeholder: "Enter your email",
  },
};

export const WithError: Story = {
  args: {
    label: "Email",
    placeholder: "Enter your email",
    error: "Invalid email address",
  },
};

export const Disabled: Story = {
  args: {
    label: "Disabled Input",
    disabled: true,
  },
};

export const Required: Story = {
  args: {
    label: "Required Field",
    required: true,
  },
};

export const Textarea: Story = {
  args: {
    label: "Description",
    placeholder: "Enter description",
  },
};

export const AllStates: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      <Input label="Default" placeholder="Type something" />
      <Input label="Error" placeholder="Invalid" error="This field is required" />
      <Input label="Disabled" disabled placeholder="Cannot edit" />
      <Input label="Required" required placeholder="Required field" />
    </div>
  ),
};
