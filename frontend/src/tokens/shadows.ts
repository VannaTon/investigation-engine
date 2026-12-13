export const shadows = {
  1: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
  2: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
  3: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
  4: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
  focusRing: "0 0 0 2px rgb(15 23 42 / 0.5)",
} as const;

export type ShadowKey = keyof typeof shadows;
