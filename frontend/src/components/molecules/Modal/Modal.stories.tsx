import type { Meta, StoryObj } from "@storybook/react";
import { Modal } from "./Modal";

const meta: Meta<typeof Modal> = {
  title: "Molecules/Modal",
  component: Modal,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Modal>;

export const Default: Story = {
  args: {
    isOpen: true,
    title: "Modal Title",
    children: <p>Modal content goes here</p>,
    onClose: () => console.log("Close"),
  },
};

export const Small: Story = {
  args: {
    isOpen: true,
    title: "Small Modal",
    size: "sm",
    children: <p>Small modal content</p>,
    onClose: () => console.log("Close"),
  },
};

export const Large: Story = {
  args: {
    isOpen: true,
    title: "Large Modal",
    size: "lg",
    children: <p>Large modal content</p>,
    onClose: () => console.log("Close"),
  },
};

export const WithoutClose: Story = {
  args: {
    isOpen: true,
    title: "No Close Button",
    showCloseButton: false,
    children: <p>No close button</p>,
    onClose: () => console.log("Close"),
  },
};

export const Closed: Story = {
  args: {
    isOpen: false,
    title: "Closed Modal",
    children: <p>This should not render</p>,
    onClose: () => console.log("Close"),
  },
};