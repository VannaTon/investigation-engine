export const zIndex = {
  base: 0,
  dropdown: 10,
  modal: 50,
  tooltip: 100,
  toast: 200,
} as const;

export type ZIndexKey = keyof typeof zIndex;
