/**
 * Breakpoint tokens extracted from Figma Page 1 (Foundations & Components)
 * File: https://www.figma.com/design/61RwPim9iOkFBTyLJzC43j
 * Node: 0:1 · Foundations & Components
 *
 * Breakpoint values:
 * - mobile: 0 to 640px
 * - tablet: 641px to 1024px
 *   desktop: above 1024px
 */

export const breakpoints = {
  mobile: 0,
  tablet: 641,
  desktop: 1025,
} as const;

export type BreakpointKey = keyof typeof breakpoints;
