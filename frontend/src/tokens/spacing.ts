/**
 * Spacing tokens extracted from Figma Page 1 (Foundations & Components)
 * Base unit: 4px
 *
 * All spacing values follow a 4px base unit scale:
 * 0 = 0px
 * 1 = 4px
 * 2 = 8px
 * 3 = 12px
 * 4 = 16px
 * 5 = 20px
 * 6 = 24px
 * 7 = 28px
 * 8 = 32px
 * 10 = 40px
 * 12 = 48px
 * 16 = 64px
 * 20 = 80px
 * 24 = 96px
 */

export const spacing = {
  0: "0px",
  1: "4px",
  2: "8px",
  3: "12px",
  4: "16px",
  5: "20px",
  6: "24px",
  7: "28px",
  8: "32px",
  10: "40px",
  12: "48px",
  16: "64px",
  20: "80px",
  24: "96px",
} as const;

export type SpacingKey = keyof typeof spacing;
