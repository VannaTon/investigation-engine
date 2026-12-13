import type { Meta, StoryObj } from "@storybook/react";
import { Avatar } from "./Avatar";

const meta: Meta<typeof Avatar> = {
  title: "Atoms/Avatar",
  component: Avatar,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Avatar>;

export const Default: Story = {
  args: {
    src: "https://example.com/avatar.jpg",
    alt: "User avatar",
  },
};

export const WithoutImage: Story = {
  args: {
    alt: "User avatar",
  },
};

export const Small: Story = {
  args: {
    src: "https://example.com/avatar.jpg",
    alt: "Small",
    size: "sm",
  },
};

export const Large: Story = {
  args: {
    src: "https://example.com/avatar.jpg",
    alt: "Large",
    size: "lg",
  },
};

export const OnlineStatus: Story = {
  args: {
    src: "https://example.com/avatar.jpg",
    alt: "Online",
    status: "online",
  },
};

export const OfflineStatus: Story = {
  args: {
    src: "https://example.com/avatar.jpg",
    alt: "Offline",
    status: "offline",
  },
};

export const BusyStatus: Story = {
  args: {
    src: "https://example.com/avatar.jpg",
    alt: "Busy",
    status: "busy",
  },
};
