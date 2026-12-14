import type { Meta, StoryObj } from "@storybook/react";
import { Tabs } from "./Tabs";

const meta: Meta<typeof Tabs> = {
  title: "Molecules/Tabs",
  component: Tabs,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Tabs>;

const tabs = [
  { id: "overview", label: "Overview", content: <p>Overview content</p> },
  { id: "details", label: "Details", content: <p>Details content</p> },
  { id: "settings", label: "Settings", content: <p>Settings content</p> },
];

export const Horizontal: Story = {
  args: { tabs, activeId: "overview", orientation: "horizontal" },
};

export const Vertical: Story = {
  args: { tabs, activeId: "overview", orientation: "vertical" },
};

export const Controlled: Story = {
  args: { tabs, activeId: "details", onChange: (id: string) => console.log("Active:", id) },
};

export const WithDisabled: Story = {
  args: {
    tabs: [
      { id: "a", label: "Tab A", content: <p>Content A</p> },
      { id: "b", label: "Tab B", content: <p>Content B</p>, disabled: true },
      { id: "c", label: "Tab C", content: <p>Content C</p> },
    ],
  },
};