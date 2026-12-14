import { forwardRef } from "react";
import { colors, spacing, typography } from "@/tokens";

interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ title, description, icon, action, className, ...props }, ref) => {
    const containerStyles: React.CSSProperties = {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: spacing[8],
      textAlign: "center",
    } as React.CSSProperties;

    const iconStyles: React.CSSProperties = {
      marginBottom: spacing[4],
      color: colors.borderDefault,
    } as React.CSSProperties;

    const titleStyles: React.CSSProperties = {
      fontSize: typography.h4.fontSize,
      fontWeight: typography.h4.fontWeight,
      color: colors.textPrimary,
      marginBottom: spacing[1],
      fontFamily: typography.h4.fontFamily.join(","),
    } as React.CSSProperties;

    const descriptionStyles: React.CSSProperties = {
      fontSize: typography.body.fontSize,
      color: colors.textMuted,
      marginBottom: spacing[4],
      maxWidth: "400px",
      fontFamily: typography.body.fontFamily.join(","),
    } as React.CSSProperties;

    return (
      <div ref={ref} className={className} style={containerStyles} {...props}>
        {icon && <div style={iconStyles}>{icon}</div>}
        {title && <h3 style={titleStyles}>{title}</h3>}
        {description && <p style={descriptionStyles}>{description}</p>}
        {action && <div>{action}</div>}
      </div>
    );
  }
);

EmptyState.displayName = "EmptyState";

export default EmptyState;