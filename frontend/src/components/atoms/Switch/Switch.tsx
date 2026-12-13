import { forwardRef } from "react";
import {
  colors,
  radii,
  spacing,
  typography,
} from "@/tokens";

interface SwitchProps {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  ({
    checked = false,
    disabled = false,
    label,
  }: SwitchProps) => {
    const trackStyles: React.CSSProperties = {
      width: spacing[6],
      height: spacing[3],
      borderRadius: radii.full,
      backgroundColor: checked ? colors.bgAccent : colors.borderDefault,
      position: "relative",
      transition: "background-color 0.2s ease",
    } as React.CSSProperties;

    const thumbStyles: React.CSSProperties = {
      width: spacing[2],
      height: spacing[2],
      borderRadius: radii.full,
      backgroundColor: colors.bgSurface,
      position: "absolute",
      top: "2px",
      left: checked ? "calc(100% - 8px)" : "2px",
      transition: "left 0.2s ease",
    } as React.CSSProperties;

    return (
      <label
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: spacing[3],
          cursor: disabled ? "not-allowed" : "pointer",
          fontFamily: typography.body.fontFamily.join(","),
          fontSize: typography.body.fontSize,
          lineHeight: typography.body.lineHeight,
          color: colors.textPrimary,
        }}
      >
        <div style={trackStyles} role="switch" aria-checked={checked}>
          <div style={thumbStyles} />
        </div>
        {label && <span>{label}</span>}
      </label>
    );
  }
);

Switch.displayName = "Switch";

export default Switch;
