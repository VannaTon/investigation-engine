/**
 * Color tokens extracted from Figma Page 1 (Foundations & Components)
 * File: https://www.figma.com/design/61RwPim9iOkFBTyLJzC43j
 * Node: 0:1 · Foundations & Components
 *
 * Primitive colors are raw values from Figma swatches.
 * Semantic colors map primitives to intent-based usage.
 */

// Primitive color values extracted directly from Figma
export const primitiveColors = {
  // Background primitives
  canvas: "#F8FAFC",
  surface: "#FFFFFF",
  subtle: "#F1F5F9",
  accent: "#0F172A",

  // Border primitives
  borderDefault: "#E2E8F0",
  borderStrong: "#CBD5E1",

  // Text primitives
  textPrimary: "#0F172A",
  textMuted: "#475569",
  textOnAccent: "#FFFFFF",

  // Status primitives
  statusFiringBg: "#FEF2F2",
  statusFiringBorder: "#FECACA",
  statusFiringText: "#B91C1C",
  statusAckBg: "#FFFBEB",
  statusAckText: "#B45309",
  statusHealthyBg: "#ECFDF5",
  statusHealthyText: "#047857",
  statusInfoBg: "#EFF6FF",
  statusInfoText: "#0369A1",
} as const;

// Semantic color mappings - intent-based names referencing primitives
export const colors = {
  // Backgrounds (semantic)
  bgCanvas: "#F8FAFC",
  bgSurface: "#FFFFFF",
  bgSubtle: "#F1F5F9",
  bgAccent: "#0F172A",

  // Borders
  borderDefault: "#E2E8F0",
  borderStrong: "#CBD5E1",

  // Text
  textPrimary: "#0F172A",
  textMuted: "#475569",
  textOnAccent: "#FFFFFF",

  // Status backgrounds
  statusFiringBg: "#FEF2F2",
  statusAckBg: "#FFFBEB",
  statusHealthyBg: "#ECFDF5",
  statusInfoBg: "#EFF6FF",

  // Status text / ink
  statusFiringText: "#B91C1C",
  statusAckText: "#B45309",
  statusHealthyText: "#047857",
  statusInfoText: "#0369A1",

  // Status borders
  statusFiringBorder: "#FECACA",
} as const;

export type PrimitiveColorKey = keyof typeof primitiveColors;
export type ColorKey = keyof typeof colors;
