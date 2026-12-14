import { forwardRef } from "react";
import { colors, radii, spacing, typography } from "@/tokens";

export type AlertVariant = "info" | "success" | "warning" | "error";
export type AlertIntent = "default" | "destructive";

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  intent?: AlertIntent;
  title?: string;
  message?: string;
  closable?: boolean;
  onClose?: () => void;
}

const variantStyles: Record<AlertVariant, React.CSSProperties> = {
  info: {
    backgroundColor: colors.statusInfoBg,
    color: colors.statusInfoText,
    borderColor: colors.borderDefault,
  },
  success: {
    backgroundColor: colors.statusHealthyBg,
    color: colors.statusHealthyText,
    borderColor: colors.borderDefault,
  },
  warning: {
    backgroundColor: colors.statusAckBg,
    color: colors.statusAckText,
    borderColor: colors.borderDefault,
  },
  error: {
    backgroundColor: colors.statusFiringBg,
    color: colors.statusFiringText,
    borderColor: colors.statusFiringBorder,
  },
} as const;

export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  ({ variant = "info", intent, title, message, closable = false, onClose, className, ...props }, ref) => {
    const styles: React.CSSProperties = {
      padding: spacing[3],
      borderRadius: radii.md,
      borderStyle: "solid",
      borderWidth: "1px",
      ...variantStyles[variant],
    } as React.CSSProperties;

    return (
      <div ref={ref} className={className} role="alert" style={styles} {...props}>
        {title && (
          <h4 style={{ fontSize: typography.h4.fontSize, fontWeight: typography.h4.fontWeight, color: styles.color, margin: `0 0 ${spacing[1]} 0` }}>
            {title}
          </h4>
        )}
        {message && (
          <p style={{ fontSize: typography.body.fontSize, color: styles.color, margin: 0 }}>
            {message}
          </p>
        )}
        {closable && (
          <button
            onClick={onClose}
            style={{
              position: "absolute",
              top: spacing[2],
              right: spacing[2],
              background: "none",
              border: "none",
              color: styles.color,
              cursor: "pointer",
              padding: 0,
              fontSize: "16px",
              lineHeight: "1",
            }}
            aria-label="Close alert"
          >
            &times;
          </button>
        )}
      </div>
    );
  }
);

Alert.displayName = "Alert";

export default Alert;