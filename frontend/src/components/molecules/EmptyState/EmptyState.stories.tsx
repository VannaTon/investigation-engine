import type { Meta, StoryObj } from "@storybook/react";
import { EmptyState } from "./EmptyState";
import { Button } from "@/components/atoms/Button";

const meta: Meta<typeof EmptyState> = {
  title: "Molecules/EmptyState",
  component: EmptyState,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof EmptyState>;

export const Default: Story = {
  args: {
    title: "No results found",
    description: "Try adjusting your search criteria.",
  },
};

export const WithIcon: Story = {
  args: {
    title: "No alerts",
    description: "All systems are operating normally.",
    icon: <span style={{ fontSize: "48px" }}>📭</span>,
  },
};

export const WithAction: Story = {
  args: {
    title: "Empty state",
    description: "No data available at this time.",
    action: <Button variant="primary">Refresh</Button>,
  },
};

export const AllStates: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem", alignItems: "center" }}>
      <EmptyState title="No results" description="Try adjusting your search." />
      <EmptyState title="No alerts" description="All systems normal." icon={<span style={{ fontSize: "48px" }}>📭</span>} />
      <EmptyState title="Empty" description="No data available." action={<Button variant="primary">Refresh</Button>} />
    </div>
  ),
};