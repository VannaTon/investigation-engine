/**
 * Border radius tokens extracted from Figma Page 1 (Foundations & Components)
 * File: https://www.figma.com/design/61RwPim9iOkFBTyLJzC43j
 * Node: 0:1 · Foundations & Components
 *
 * Radius values extracted from Figma design context:
 * - radius-sm: 6px (from ConfigMap/YAML editor containers)
 * - radius-md: 8px (from Component Library container)
 */

export const radii = {
  sm: "6px",
  md: "8px",
  lg: "12px",
  xl: "16px",
  full: "9999px",
} as const;

export type RadiusKey = keyof typeof radii;
