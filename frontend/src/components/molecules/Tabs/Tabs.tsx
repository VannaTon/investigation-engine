import { forwardRef, useState, useCallback } from "react";
import { Button } from "@/components/atoms/Button";
import { colors, spacing, typography } from "@/tokens";

export type TabsOrientation = "horizontal" | "vertical";

export interface Tab {
  id: string;
  label: string;
  content?: React.ReactNode;
  disabled?: boolean;
}

interface TabsProps {
  tabs: Tab[];
  activeId?: string;
  defaultId?: string;
  orientation?: TabsOrientation;
  onChange?: (id: string) => void;
  className?: string;
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(
  ({ tabs, activeId, defaultId, orientation = "horizontal", onChange, className, ...props }, ref) => {
    const [active, setActive] = useState(defaultId || tabs[0]?.id || "");
    const currentId = activeId !== undefined ? activeId : active;

    const handleTabClick = useCallback((id: string) => {
      const tab = tabs.find((t) => t.id === id);
      if (tab?.disabled) return;
      setActive(id);
      onChange?.(id);
    }, [tabs, onChange]);

    const containerStyles: React.CSSProperties = {
      display: "flex",
      flexDirection: orientation === "vertical" ? "column" : "row",
      gap: spacing[1],
    } as React.CSSProperties;

    const tabListStyles: React.CSSProperties = {
      display: "flex",
      gap: 0,
      borderBottom: orientation === "horizontal" ? "1px solid" : "none",
      borderColor: colors.borderDefault,
      marginBottom: spacing[3],
    } as React.CSSProperties;

    const tabStyles = (tab: Tab, isActive: boolean): React.CSSProperties => ({
      padding: `${spacing[2]} ${spacing[4]}`,
      border: "none",
      backgroundColor: isActive ? colors.bgAccent : "transparent",
      color: isActive ? colors.textOnAccent : colors.textMuted,
      fontFamily: typography.h4.fontFamily.join(","),
      fontSize: typography.h4.fontSize,
      fontWeight: isActive ? typography.h4.fontWeight : typography.body.fontWeight,
      cursor: tab.disabled ? "not-allowed" : "pointer",
      borderBottom: isActive && orientation === "horizontal" ? "2px solid" : "none",
      borderBottomColor: colors.textOnAccent,
      textAlign: "left",
      flex: orientation === "vertical" ? 1 : 0,
    } as React.CSSProperties);

    return (
      <div ref={ref} className={className} style={containerStyles} {...props} role="tablist">
        <div style={tabListStyles}>
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              variant="ghost"
              size="md"
              disabled={tab.disabled}
              onClick={() => handleTabClick(tab.id)}
              style={{ ...tabStyles(tab, currentId === tab.id), borderRadius: 0, borderBottom: "none" }}
              role="tab"
              aria-selected={currentId === tab.id}
            >
              {tab.label}
            </Button>
          ))}
        </div>
        <div style={{ paddingTop: spacing[2] }}>
          {tabs.find((t) => t.id === currentId)?.content}
        </div>
      </div>
    );
  }
);

Tabs.displayName = "Tabs";

export default Tabs;