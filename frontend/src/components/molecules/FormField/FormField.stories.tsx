import type { Meta, StoryObj } from "@storybook/react";
import { FormField } from "./FormField";
import { Input } from "@/components/atoms/Input";

const meta: Meta<typeof FormField> = {
  title: "Molecules/FormField",
  component: FormField,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof FormField>;

export const Default: Story = {
  args: {
    label: "Email",
    hint: "We\'ll never share your email",
    children: <Input placeholder="Enter your email" />,
  },
};

export const WithError: Story = {
  args: {
    label: "Email",
    error: "Invalid email address",
    children: <Input placeholder="Enter your email" />,
  },
};

export const Required: Story = {
  args: {
    label: "Email",
    required: true,
    children: <Input placeholder="Enter your email" />,
  },
};

export const Disabled: Story = {
  args: {
    label: "Email",
    disabled: true,
    children: <Input placeholder="Enter your email" disabled />,
  },
};

export const AllStates: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem", width: "400px" }}>
      <FormField label="Name" hint="Enter your name" children={<Input placeholder="John Doe" />} />
      <FormField label="Email" error="Invalid email" children={<Input placeholder="email@test.com" />} />
      <FormField label="Required Field" required children={<Input placeholder="Required" />} />
      <FormField label="Disabled" disabled children={<Input placeholder="Disabled" disabled />} />
    </div>
  ),
};