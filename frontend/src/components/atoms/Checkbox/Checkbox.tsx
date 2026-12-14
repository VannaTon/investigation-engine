import { forwardRef } from "react";
import {
  colors,
  radii,
  spacing,
  typography,
} from "@/tokens";

interface CheckboxProps {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  name?: string;
  value?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({
    checked = false,
    onChange,
    disabled = false,
    label,
    name,
    value,
    ...props
  }, ref) => {
    const styles: React.CSSProperties = {
      width: spacing[4],
      height: spacing[4],
      borderRadius: radii.sm,
      borderStyle: "solid",
      borderWidth: "1px",
      borderColor: checked ? colors.bgAccent : colors.borderDefault,
      backgroundColor: checked ? colors.bgAccent : colors.bgSurface,
      cursor: disabled ? "not-allowed" : "pointer",
      accentColor: colors.bgAccent,
    } as React.CSSProperties;

    return (
      <label
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: spacing[2],
          cursor: disabled ? "not-allowed" : "pointer",
          fontFamily: typography.body.fontFamily.join(","),
          fontSize: typography.body.fontSize,
          lineHeight: typography.body.lineHeight,
          color: colors.textPrimary,
        }}
      >
        <input
          ref={ref}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange?.(e.target.checked)}
          disabled={disabled}
          name={name}
          value={value}
          style={styles}
          {...props}
        />
        {label && <span>{label}</span>}
      </label>
    );
  }
);

Checkbox.displayName = "Checkbox";

export default Checkbox;
