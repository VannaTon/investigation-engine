import type { Preview } from "@storybook/react";
import "../src/index.css";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      default: "canvas",
      values: [
        { name: "canvas", value: "#F8FAFC" },
        { name: "surface", value: "#FFFFFF" },
        { name: "subtle", value: "#F1F5F9" },
        { name: "accent", value: "#0F172A" },
      ],
    },
    a11y: {
      element: "#storybook-root",
      config: {},
      options: {
        checkContrast: true,
        checkNoA11yLabel: true,
        checkNoA11yRole: true,
        restoreScroll: true,
      },
    },
  },
};

export default preview;
