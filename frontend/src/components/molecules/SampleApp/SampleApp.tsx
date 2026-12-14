import { forwardRef } from "react";
import { colors, radii, spacing, typography } from "@/tokens";

export interface SampleAppProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  children?: React.ReactNode;
}

export const SampleApp = forwardRef<HTMLDivElement, SampleAppProps>(
  ({ title = "Sample App", children, className, ...props }, ref) => {
    const styles: React.CSSProperties = {
      backgroundColor: colors.bgSurface,
      border: "1px solid",
      borderColor: colors.borderDefault,
      borderRadius: radii.lg,
      padding: spacing[4],
    } as React.CSSProperties;

    return (
      <div ref={ref} className={className} style={styles} {...props}>
        {title && <h2 style={{ fontFamily: typography.h4.fontFamily.join(","), fontSize: typography.h4.fontSize, color: colors.textPrimary, marginBottom: spacing[2] }}>{title}</h2>}
        {children}
      </div>
    );
  }
);

SampleApp.displayName = "SampleApp";
export default SampleApp;