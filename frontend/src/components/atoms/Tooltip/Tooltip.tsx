import React from "react";
import { forwardRef, useState } from "react";
import {
  colors,
  radii,
  spacing,
  typography,
  zIndex,
} from "@/tokens";

export type TooltipPlacement = "top" | "bottom" | "left" | "right";

interface TooltipProps {
  children: React.ReactNode;
  trigger: React.ReactElement;
  placement?: TooltipPlacement;
  disabled?: boolean;
}

export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(
  ({ children, trigger, placement = "top", disabled = false }) => {
    const [isOpen, setIsOpen] = useState(false);

    const styles: React.CSSProperties = {
      backgroundColor: colors.bgAccent,
      color: colors.textOnAccent,
      borderRadius: radii.sm,
      fontSize: typography.caption.fontSize,
      padding: `${spacing[1]} ${spacing[3]}`,
      pointerEvents: "none",
      zIndex: zIndex.tooltip,
      whiteSpace: "nowrap",
      position: "absolute",
    } as React.CSSProperties;

    const placementStyles: Record<TooltipPlacement, React.CSSProperties> = {
      top: {
        bottom: "100%",
        left: "50%",
        transform: "translateX(-50%)",
        marginBottom: spacing[2],
      },
      bottom: {
        top: "100%",
        left: "50%",
        transform: "translateX(-50%)",
        marginTop: spacing[2],
      },
      left: {
        right: "100%",
        top: "50%",
        transform: "translateY(-50%)",
        marginRight: spacing[2],
      },
      right: {
        left: "100%",
        top: "50%",
        transform: "translateY(-50%)",
        marginLeft: spacing[2],
      },
    } as const;

    const tooltipStyles = { ...styles, ...placementStyles[placement] };

    return (
      <span
        style={{ position: "relative", display: "inline-flex" }}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
      >
        {React.cloneElement(trigger as React.ReactElement<HTMLDivElement>, {})}
        {isOpen && !disabled && (
          <span style={tooltipStyles} role="tooltip">
            {children}
          </span>
        )}
      </span>
    );
  }
);

Tooltip.displayName = "Tooltip";

export default Tooltip;
