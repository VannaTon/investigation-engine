import { forwardRef } from "react";
import { colors, radii, spacing } from "@/tokens";

export type CardVariant = "default" | "elevated" | "outlined";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  children?: React.ReactNode;
}

const variantStyles: Record<CardVariant, React.CSSProperties> = {
  default: {
    backgroundColor: colors.bgSurface,
    border: "none",
    boxShadow: "none",
  },
  elevated: {
    backgroundColor: colors.bgSurface,
    border: "none",
    boxShadow: "var(--shadow-2)",
  },
  outlined: {
    backgroundColor: colors.bgSurface,
    borderColor: colors.borderDefault,
    borderStyle: "solid",
    borderWidth: "1px",
    boxShadow: "none",
  },
} as const;

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ variant = "default", header, footer, children, className, ...props }, ref) => {
    const styles: React.CSSProperties = {
      borderRadius: radii.lg,
      ...variantStyles[variant],
    } as React.CSSProperties;

    return (
      <div ref={ref} className={className} style={styles} {...props}>
        {header && <div style={{ paddingBottom: spacing[2] }}>{header}</div>}
        <div>{children}</div>
        {footer && <div style={{ paddingTop: spacing[2] }}>{footer}</div>}
      </div>
    );
  }
);

Card.displayName = "Card";

export default Card;