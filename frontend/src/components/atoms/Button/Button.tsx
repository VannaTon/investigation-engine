import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import {
  colors,
  radii,
  spacing,
  typography,
} from "@/tokens";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const baseStyles: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  fontFamily: typography.h4.fontFamily.join(","),
  fontWeight: typography.h4.fontWeight,
  fontSize: typography.h4.fontSize,
  lineHeight: typography.h4.lineHeight,
  letterSpacing: typography.h4.letterSpacing,
  borderRadius: radii.sm,
  borderStyle: "solid",
  borderWidth: "1px",
  cursor: "pointer",
  outline: "none",
} as const;

const variantBaseStyles: Record<ButtonVariant, React.CSSProperties> = {
  primary: {
    backgroundColor: colors.bgAccent,
    color: colors.textOnAccent,
    borderColor: colors.bgAccent,
  },
  secondary: {
    backgroundColor: colors.bgSurface,
    color: colors.textPrimary,
    borderColor: colors.borderStrong,
  },
  ghost: {
    backgroundColor: "transparent",
    color: colors.textPrimary,
    borderColor: "transparent",
  },
  danger: {
    backgroundColor: colors.statusFiringBg,
    color: colors.statusFiringText,
    borderColor: colors.statusFiringBorder,
  },
} as const;

const sizeStyles: Record<ButtonSize, React.CSSProperties> = {
  sm: {
    padding: `${spacing[2]} ${spacing[4]}`,
    gap: spacing[2],
  },
  md: {
    padding: `${spacing[3]} ${spacing[6]}`,
    gap: spacing[3],
  },
  lg: {
    padding: `${spacing[4]} ${spacing[8]}`,
    gap: spacing[4],
  },
} as const;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading = false, disabled, className, ...props }, ref) => {
    const styles: React.CSSProperties = {
      ...baseStyles,
      ...variantBaseStyles[variant],
      ...sizeStyles[size],
    };

    return (
      <button
        ref={ref}
        type="button"
        disabled={disabled || loading}
        aria-disabled={disabled || loading}
        className={className}
        style={styles}
        {...props}
      >
        {loading && (
          <Loader2
            style={{ width: "1em", height: "1em", color: "currentColor" }}
          />
        )}
        {props.children}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
