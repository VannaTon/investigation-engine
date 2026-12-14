import { forwardRef } from "react";
import {
  colors,
  radii,
  spacing,
  typography,
} from "@/tokens";

export type BadgeVariant = "default" | "secondary" | "destructive" | "outline";
export type BadgeSize = "sm" | "md" | "lg";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
}

const variantStyles: Record<BadgeVariant, React.CSSProperties> = {
  default: {
    backgroundColor: colors.bgSubtle,
    color: colors.textPrimary,
  },
  secondary: {
    backgroundColor: colors.bgSurface,
    color: colors.textPrimary,
    borderStyle: "solid",
    borderWidth: "1px",
    borderColor: colors.borderDefault,
  },
  destructive: {
    backgroundColor: colors.statusFiringBg,
    color: colors.statusFiringText,
  },
  outline: {
    backgroundColor: "transparent",
    color: colors.textPrimary,
    borderStyle: "solid",
    borderWidth: "1px",
    borderColor: colors.borderDefault,
  },
} as const;

const sizeStyles: Record<BadgeSize, React.CSSProperties> = {
  sm: {
    fontSize: "11px",
    lineHeight: "16px",
    padding: `${spacing[0]} ${spacing[2]}`,
  },
  md: {
    fontSize: typography.h4.fontSize,
    lineHeight: typography.h4.lineHeight,
    padding: `${spacing[1]} ${spacing[3]}`,
  },
  lg: {
    fontSize: typography.h3.fontSize,
    lineHeight: typography.h3.lineHeight,
    padding: `${spacing[2]} ${spacing[4]}`,
  },
} as const;

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ variant = "default", size = "md", className, ...props }, ref) => {
    const styles: React.CSSProperties = {
      display: "inline-flex",
      alignItems: "center",
      borderRadius: radii.full,
      borderStyle: "solid",
      borderWidth: "1px",
      fontFamily: typography.h4.fontFamily.join(","),
      fontWeight: typography.h4.fontWeight,
      ...variantStyles[variant as keyof typeof variantStyles],
      ...sizeStyles[size as keyof typeof sizeStyles],
    } as React.CSSProperties;

    return (
      <span
        ref={ref}
        className={className}
        style={styles}
        {...props}
      />
    );
  }
);

Badge.displayName = "Badge";

export default Badge;
