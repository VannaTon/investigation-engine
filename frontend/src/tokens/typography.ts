export const typography = {
  fontFamily: {
    sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
    mono: ["JetBrains Mono", "ui-monospace", "monospace"],
  } as const,
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  } as const,
  h1: {
    fontFamily: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
    fontSize: "19px",
    fontWeight: 700,
    lineHeight: "28.5px",
    letterSpacing: "-0.38px",
  } as const,
  h2: {
    fontFamily: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
    fontSize: "16px",
    fontWeight: 600,
    lineHeight: "24px",
    letterSpacing: "-0.2px",
  } as const,
  h3: {
    fontFamily: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
    fontSize: "14px",
    fontWeight: 600,
    lineHeight: "20px",
    letterSpacing: "-0.1px",
  } as const,
  h4: {
    fontFamily: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
    fontSize: "13px",
    fontWeight: 500,
    lineHeight: "18px",
    letterSpacing: "0",
  } as const,
  body: {
    fontFamily: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
    fontSize: "13px",
    fontWeight: 400,
    lineHeight: "19.5px",
    letterSpacing: "0",
  } as const,
  caption: {
    fontFamily: ["JetBrains Mono", "ui-monospace", "monospace"],
    fontSize: "13px",
    fontWeight: 400,
    lineHeight: "18px",
    letterSpacing: "0",
  } as const,
} as const;

export type TypographyKey = keyof typeof typography;
