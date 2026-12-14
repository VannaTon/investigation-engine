import { forwardRef } from "react";
import {
  colors,
  radii,
  spacing,
  typography,
} from "@/tokens";

interface RadioProps {
  checked?: boolean;
  onChange?: (value: string | null) => void;
  disabled?: boolean;
  label?: string;
  name?: string;
  value: string;
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  ({
    checked = false,
    onChange,
    disabled = false,
    label,
    name,
    value,
    ...props
  }, ref) => {
    const isChecked = checked;

    const styles: React.CSSProperties = {
      width: spacing[4],
      height: spacing[4],
      borderRadius: radii.full,
      borderStyle: "solid",
      borderWidth: "2px",
      borderColor: isChecked ? colors.bgAccent : colors.borderDefault,
      backgroundColor: colors.bgSurface,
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
          type="radio"
          checked={isChecked}
          onChange={() => onChange?.(value)}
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

Radio.displayName = "Radio";

export default Radio;
