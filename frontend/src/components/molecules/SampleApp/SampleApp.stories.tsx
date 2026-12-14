import type { Meta, StoryObj } from "@storybook/react";
import { SampleApp } from "./SampleApp";

const meta: Meta<typeof SampleApp> = { title: "Molecules/SampleApp", component: SampleApp, parameters: { layout: "centered" }, tags: ["autodocs"] };
export default meta;
type Story = StoryObj<typeof SampleApp>;
export const Default: Story = { args: { title: "Sample App", children: <p>Sample content</p> } };
export const Empty: Story = { args: {} };