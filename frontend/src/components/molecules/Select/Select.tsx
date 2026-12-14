import { forwardRef, useState, useCallback } from "react";
import { Button } from "@/components/atoms/Button";
import { Icon } from "@/components/atoms/Icon";
import { colors, radii, spacing, typography } from "@/tokens";

export type SelectMode = "single" | "multi";
export type SelectSize = "sm" | "md" | "lg";

export interface Option {
  value: string;
  label: string;
  disabled?: boolean;
  group?: string;
}

interface SelectProps {
  options: Option[];
  value?: string | string[];
  mode?: SelectMode;
  size?: SelectSize;
  placeholder?: string;
  disabled?: boolean;
  searchable?: boolean;
  onChange?: (value: string | string[] | null) => void;
  className?: string;
}

export const Select = forwardRef<HTMLDivElement, SelectProps>(
  ({ options, value, mode = "single", size = "md", placeholder, disabled = false, searchable = false, onChange, className }, ref) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    const selectedValue: string[] | string | null = value ?? null;
    const isSelected = (v: string) => {
      if (mode === "multi") {
        const arr = Array.isArray(selectedValue) ? selectedValue : [];
        return arr.includes(v);
      }
      return selectedValue === v;
    };

    const filteredOptions = options.filter((opt) =>
      !opt.disabled && opt.label.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSelect = useCallback((opt: Option) => {
      if (opt.disabled) return;
      if (mode === "multi") {
        const arr = Array.isArray(selectedValue) ? selectedValue : [];
        const next = arr.includes(opt.value)
          ? arr.filter((v: string) => v !== opt.value)
          : [...arr, opt.value];
        onChange?.(next);
      } else {
        onChange?.(opt.value);
        setIsOpen(false);
      }
    }, [mode, selectedValue, onChange, isSelected]);

    const sizeStyles: Record<SelectSize, React.CSSProperties> = {
      sm: { padding: `${spacing[1]} ${spacing[2]}`, fontSize: "12px" },
      md: { padding: `${spacing[2]} ${spacing[3]}`, fontSize: typography.body.fontSize },
      lg: { padding: `${spacing[3]} ${spacing[4]}`, fontSize: typography.h4.fontSize },
    } as const;

    const triggerStyles: React.CSSProperties = {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      width: "100%",
      backgroundColor: colors.bgSurface,
      border: "1px solid",
      borderColor: colors.borderDefault,
      borderRadius: radii.sm,
      color: colors.textPrimary,
      cursor: disabled ? "not-allowed" : "pointer",
      ...sizeStyles[size],
    } as React.CSSProperties;

    const menuStyles: React.CSSProperties = {
      position: "absolute",
      top: "100%",
      left: 0,
      right: 0,
      backgroundColor: colors.bgSurface,
      border: "1px solid",
      borderColor: colors.borderDefault,
      borderRadius: radii.sm,
      marginTop: spacing[0],
      boxShadow: "var(--shadow-2)",
      zIndex: 50,
      maxHeight: "200px",
      overflowY: "auto",
    } as React.CSSProperties;

    const searchInputStyles: React.CSSProperties = {
      width: "100%",
      padding: spacing[2],
      border: "none",
      borderBottom: "1px solid",
      borderColor: colors.borderDefault,
      outline: "none",
      fontFamily: typography.body.fontFamily.join(","),
      fontSize: typography.body.fontSize,
    } as React.CSSProperties;

    const displayValue = selectedValue === null || (Array.isArray(selectedValue) && selectedValue.length === 0)
      ? placeholder || "Select an option"
      : mode === "multi"
        ? (selectedValue as string[]).join(", ")
        : options.find((o) => o.value === selectedValue)?.label || String(selectedValue);

    return (
      <div ref={ref} className={className} style={{ position: "relative", width: "100%" }}>
        <Button
          variant="ghost"
          size={size}
          disabled={disabled}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          style={{ ...triggerStyles, textAlign: "left", justifyContent: "space-between" }}
        >
          {displayValue}
          <Icon name="ChevronDown" size="sm" />
        </Button>
        {isOpen && (
          <div style={menuStyles}>
            {searchable && (
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                style={searchInputStyles}
              />
            )}
            {filteredOptions.map((opt) => (
              <div
                key={opt.value}
                style={{
                  padding: `${spacing[1]} ${spacing[3]}`,
                  cursor: opt.disabled ? "not-allowed" : "pointer",
                  color: opt.disabled ? colors.textMuted : colors.textPrimary,
                  backgroundColor: isSelected(opt.value) ? colors.bgSubtle : "transparent",
                  fontSize: typography.body.fontSize,
                  fontFamily: typography.body.fontFamily.join(","),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
                onClick={() => handleSelect(opt)}
              >
                {opt.label}
                {isSelected(opt.value) && <Icon name="Check" size="sm" style={{ color: colors.bgAccent }} />}
              </div>
            ))}
            {filteredOptions.length === 0 && (
              <div style={{ padding: spacing[3], color: colors.textMuted, textAlign: "center" }}>
                No results found
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
);

Select.displayName = "Select";

export default Select;