/**
 * Typography tokens extracted from Figma Page 1 (Foundations & Components)
 * File: https://www.figma.com/design/61RwPim9iOkFBTyLJzC43j
 * Node: 0:1 · Foundations & Components
 *
 * Font families extracted from Figma:
 * - Inter (heading/ui labels)
 * - JetBrains Mono (monospace labels)
 */

export const typography = {
  // Font families
  fontFamily: {
    sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
    mono: ["JetBrains Mono", "ui-monospace", "monospace"],
  } as const,

  // Font weights
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  } as const,

  // h1: Heading 1 — Inter Bold, 19px, line-height 28.5, letter-spacing -0.38
  h1: {
    fontFamily: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
    fontSize: "19px",
    fontWeight: 700,
    lineHeight: "28.5px",
    letterSpacing: "-0.38px",
  } as const,

  // h2: heading/section — Inter Semi Bold, 16px, line-height 24, letter-spacing -0.2
  h2: {
    fontFamily: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
    fontSize: "16px",
    fontWeight: 600,
    lineHeight: "24px",
    letterSpacing: "-0.2px",
  } as const,

  // h3: heading/card — Inter Semi Bold, 14px, line-height 20, letter-spacing -0.1
  h3: {
    fontFamily: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
    fontSize: "14px",
    fontWeight: 600,
    lineHeight: "20px",
    letterSpacing: "-0.1px",
  } as const,

  // h4: label/ui — Inter Medium, 13px, line-height 18
  h4: {
    fontFamily: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
    fontSize: "13px",
    fontWeight: 500,
    lineHeight: "18px",
    letterSpacing: "0",
  } as const,

  // body — Inter Regular, 13px, line-height 19.5
  body: {
    fontFamily: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
    fontSize: "13px",
    fontWeight: 400,
    lineHeight: "19.5px",
    letterSpacing: "0",
  } as const,

  // caption — smaller text for captions/auxiliary info
  caption: {
    fontFamily: ["JetBrains Mono", "ui-monospace", "monospace"],
    fontSize: "13px",
    fontWeight: 400,
    lineHeight: "18px",
    letterSpacing: "0",
  } as const,
} as const;

export type TypographyKey = keyof typeof typography;
