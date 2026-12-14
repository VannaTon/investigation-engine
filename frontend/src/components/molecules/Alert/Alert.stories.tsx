import type { Meta, StoryObj } from "@storybook/react";
import { Alert } from "./Alert";

const meta: Meta<typeof Alert> = {
  title: "Molecules/Alert",
  component: Alert,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Alert>;

export const Info: Story = {
  args: { variant: "info", title: "Info", message: "This is an informational alert." },
};

export const Success: Story = {
  args: { variant: "success", title: "Success", message: "Operation completed successfully." },
};

export const Warning: Story = {
  args: { variant: "warning", title: "Warning", message: "Please review this item." },
};

export const Error: Story = {
  args: { variant: "error", title: "Error", message: "An error occurred." },
};

export const Closable: Story = {
  args: { variant: "info", title: "Closable", message: "This alert can be closed.", closable: true, onClose: () => console.log("Closed") },
};

export const AllVariants: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", width: "400px" }}>
      <Alert variant="info" title="Info">Info alert</Alert>
      <Alert variant="success" title="Success">Success alert</Alert>
      <Alert variant="warning" title="Warning">Warning alert</Alert>
      <Alert variant="error" title="Error">Error alert</Alert>
    </div>
  ),
};