import React from "react";
import { forwardRef } from "react";
import {
  colors,
  radii,
  spacing,
  typography,
} from "../../../../src/tokens";

export type InputType = "text" | "textarea" | "select";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  type?: InputType;
  label?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      type = "text",
      label,
      error,
      disabled,
      required,
      value,
      onChange,
      placeholder,
      className,
      ...restProps
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = React.useState(false);

    const styles: React.CSSProperties = {
      backgroundColor: "var(--color-bg-surface)",
      color: "var(--color-text-primary)",
      borderColor: error ? "var(--color-status-firing-text)" : "var(--color-border-default)",
      borderRadius: radii.sm,
      borderStyle: "solid",
      borderWidth: "1px",
      fontFamily: typography.body.fontFamily.join(","),
      fontSize: typography.body.fontSize,
      lineHeight: typography.body.lineHeight,
      letterSpacing: typography.body.letterSpacing,
      padding: `${spacing[2]} ${spacing[4]}`,
      width: "100%",
      outline: "none",
    } as React.CSSProperties;

    const labelStyles: React.CSSProperties = {
      fontFamily: typography.h4.fontFamily.join(","),
      fontSize: typography.h4.fontSize,
      fontWeight: typography.h4.fontWeight,
      lineHeight: typography.h4.lineHeight,
      color: colors.textPrimary,
      marginBottom: spacing[1],
      display: "block",
    } as React.CSSProperties;

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: spacing[1] }}>
        {label && (
          <label style={labelStyles} htmlFor={restProps.id}>
            {label}
            {required && (
              <span style={{ color: colors.statusFiringText }}>*</span>
            )}
          </label>
        )}
        <input
          ref={ref}
          type={type}
          disabled={disabled}
          required={required}
          value={value}
          onChange={(e) => {
            setIsFocused(true);
            onChange?.(e);
          }}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          className={className}
          style={{
            ...styles,
            ...(isFocused || error
              ? {
                  borderColor: error
                    ? colors.statusFiringText
                    : colors.bgAccent,
                  boxShadow: error
                    ? undefined
                    : `0 0 0 2px rgb(15 23 42 / 0.2)`,
                }
              : {}),
          }}
          {...restProps}
        />
        {error && (
          <span style={{ color: colors.statusFiringText, fontSize: typography.caption.fontSize, marginTop: spacing[1] }}>
            {error}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;
