/**
 * Z-index tokens extracted from Figma Page 1 (Foundations & Components)
 * File: https://www.figma.com/design/61RwPim9iOkFBTyLJzC43j
 * Node: 0:1 · Foundations & Components
 */

export const zIndex = {
  base: 0,
  dropdown: 10,
  modal: 50,
  tooltip: 100,
  toast: 200,
} as const;

export type ZIndexKey = keyof typeof zIndex;
