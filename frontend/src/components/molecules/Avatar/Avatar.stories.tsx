import type { Meta, StoryObj } from "@storybook/react";
import { Avatar } from "./Avatar";

const meta: Meta<typeof Avatar> = {
  title: "Avatar",
  component: Avatar,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Avatar>;

export const Default: Story = { args: { src: "data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20width=\'100\'%20height=\'100\'%20viewBox=\'0%200%20100%20100\'%3E%3Ccircle%20cx=\'50\'%20cy=\'50\'%20r=\'40\'%20fill=\'%23CCC\'/%3E%3Ccircle%20cx=\'50\'%20cy=\'30\'%20r=\'10\'%20fill=\'%23999\'/%3E%3C/svg%3E", alt: "User avatar" } };
export const WithoutImage: Story = { args: { alt: "User avatar" } };
export const Small: Story = { args: { src: "data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20width=\'100\'%20height=\'100\'%20viewBox=\'0%200%20100%20100\'%3E%3Ccircle%20cx=\'50\'%20cy=\'50\'%20r=\'40\'%20fill=\'%23CCC\'/%3E%3Ccircle%20cx=\'50\'%20cy=\'30\'%20r=\'10\'%20fill=\'%23999\'/%3E%3C/svg%3E", alt: "Small", size: "sm" } };
export const Large: Story = { args: { src: "data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20width=\'100\'%20height=\'100\'%20viewBox=\'0%200%20100%20100\'%3E%3Ccircle%20cx=\'50\'%20cy=\'50\'%20r=\'40\'%20fill=\'%23CCC\'/%3E%3Ccircle%20cx=\'50\'%20cy=\'30\'%20r=\'10\'%20fill=\'%23999\'/%3E%3C/svg%3E", alt: "Large", size: "lg" } };
export const OnlineStatus: Story = { args: { src: "data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20width=\'100\'%20height=\'100\'%20viewBox=\'0%200%20100%20100\'%3E%3Ccircle%20cx=\'50\'%20cy=\'50\'%20r=\'40\'%20fill=\'%23CCC\'/%3E%3Ccircle%20cx=\'50\'%20cy=\'30\'%20r=\'10\'%20fill=\'%23999\'/%3E%3C/svg%3E", alt: "Online", status: "online" } };
export const OfflineStatus: Story = { args: { src: "data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20width=\'100\'%20height=\'100\'%20viewBox=\'0%200%20100%20100\'%3E%3Ccircle%20cx=\'50\'%20cy=\'50\'%20r=\'40\'%20fill=\'%23CCC\'/%3E%3Ccircle%20cx=\'50\'%20cy=\'30\'%20r=\'10\'%20fill=\'%23999\'/%3E%3C/svg%3E", alt: "Offline", status: "offline" } };
export const BusyStatus: Story = { args: { src: "data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20width=\'100\'%20height=\'100\'%20viewBox=\'0%200%20100%20100\'%3E%3Ccircle%20cx=\'50\'%20cy=\'50\'%20r=\'40\'%20fill=\'%23CCC\'/%3E%3Ccircle%20cx=\'50\'%20cy=\'30\'%20r=\'10\'%20fill=\'%23999\'/%3E%3C/svg%3E", alt: "Busy", status: "busy" } };
