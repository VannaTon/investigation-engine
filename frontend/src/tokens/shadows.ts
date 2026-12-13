/**
 * Shadow / elevation tokens extracted from Figma Page 1 (Foundations & Components)
 * File: https://www.figma.com/design/61RwPim9iOkFBTyLJzC43j
 * Node: 0:1 · Foundations & Components
 *
 * Shadow values use the format: "offsetX offsetY blur spread color"
 */

export const shadows = {
  // elevation 1: subtle shadow for cards, dropdowns
  1: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
  // elevation 2: moderate shadow for raised surfaces
  2: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
  // elevation 3: strong shadow for modals, overlays
  3: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
  // elevation 4: strongest shadow for deep overlays
  4: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
  // focus ring: accessible focus indicator
  focusRing: "0 0 0 2px rgb(15 23 42 / 0.5)",
} as const;

export type ShadowKey = keyof typeof shadows;
