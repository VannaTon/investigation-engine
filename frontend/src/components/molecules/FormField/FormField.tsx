import { forwardRef } from "react";
import { colors, spacing, typography } from "@/tokens";

interface FormFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  disabled?: boolean;
  children?: React.ReactNode;
}

export const FormField = forwardRef<HTMLDivElement, FormFieldProps>(
  ({ label, error, hint, required, disabled, children, className, ...props }, ref) => {
    const labelStyles: React.CSSProperties = {
      fontFamily: typography.h4.fontFamily.join(","),
      fontSize: typography.h4.fontSize,
      fontWeight: typography.h4.fontWeight,
      lineHeight: typography.h4.lineHeight,
      color: colors.textPrimary,
      marginBottom: spacing[1],
      display: "block",
    } as React.CSSProperties;

    const hintStyles: React.CSSProperties = {
      fontSize: typography.caption.fontSize,
      color: colors.textMuted,
      marginTop: spacing[1],
    } as React.CSSProperties;

    const errorStyles: React.CSSProperties = {
      fontSize: typography.caption.fontSize,
      color: colors.statusFiringText,
      marginTop: spacing[1],
    } as React.CSSProperties;

    return (
      <div ref={ref} className={className} style={{ display: "flex", flexDirection: "column", gap: spacing[1] }} {...props}>
        {label && (
          <label style={labelStyles}>
            {label}
            {required && <span style={{ color: colors.statusFiringText, marginLeft: spacing[0] }}>*</span>}
          </label>
        )}
        {children}
        {error && <span style={errorStyles}>{error}</span>}
        {!error && hint && <span style={hintStyles}>{hint}</span>}
      </div>
    );
  }
);

FormField.displayName = "FormField";

export default FormField;