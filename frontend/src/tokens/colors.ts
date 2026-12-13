/**
 * Color tokens extracted from Figma Page 1 (Foundations & Components)
 */
export const primitiveColors = {
  canvas: "#F8FAFC",
  surface: "#FFFFFF",
  subtle: "#F1F5F9",
  accent: "#0F172A",
  borderDefault: "#E2E8F0",
  borderStrong: "#CBD5E1",
  textPrimary: "#0F172A",
  textMuted: "#475569",
  textOnAccent: "#FFFFFF",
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

export const colors = {
  bgCanvas: "#F8FAFC",
  bgSurface: "#FFFFFF",
  bgSubtle: "#F1F5F9",
  bgAccent: "#0F172A",
  borderDefault: "#E2E8F0",
  borderStrong: "#CBD5E1",
  textPrimary: "#0F172A",
  textMuted: "#475569",
  textOnAccent: "#FFFFFF",
  statusFiringBg: "#FEF2F2",
  statusAckBg: "#FFFBEB",
  statusHealthyBg: "#ECFDF5",
  statusInfoBg: "#EFF6FF",
  statusFiringText: "#B91C1C",
  statusAckText: "#B45309",
  statusHealthyText: "#047857",
  statusInfoText: "#0369A1",
  statusFiringBorder: "#FECACA",
} as const;

export type PrimitiveColorKey = keyof typeof primitiveColors;
export type ColorKey = keyof typeof colors;
