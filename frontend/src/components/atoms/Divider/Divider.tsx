import { forwardRef } from "react";
import { colors, spacing } from "@/tokens";

export type DividerOrientation = "horizontal" | "vertical";
export type DividerVariant = "default" | "muted";

interface DividerProps extends React.HTMLAttributes<HTMLHRElement> {
  orientation?: DividerOrientation;
  variant?: DividerVariant;
}

export const Divider = forwardRef<HTMLHRElement, DividerProps>(
  ({ orientation = "horizontal", variant = "default", className, ...props }, ref) => {
    const styles: React.CSSProperties = {
      border: "none",
      backgroundColor: colors.borderDefault,
    } as React.CSSProperties;

    if (orientation === "vertical") {
      styles.width = "1px";
      styles.height = "auto";
      styles.marginLeft = spacing[2];
      styles.marginRight = spacing[2];
    } else {
      styles.width = "100%";
      styles.height = "1px";
      styles.marginTop = spacing[2];
      styles.marginBottom = spacing[2];
    }

    if (variant === "muted") {
      styles.opacity = 0.5;
    }

    return (
      <hr
        ref={ref}
        className={className}
        style={styles}
        {...props}
      />
    );
  }
);

Divider.displayName = "Divider";

export default Divider;
