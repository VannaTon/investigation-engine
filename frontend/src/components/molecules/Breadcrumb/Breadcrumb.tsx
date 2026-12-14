import { forwardRef } from "react";
import { colors, spacing, typography } from "@/tokens";

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[];
  separator?: string;
}

export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(
  ({ items, separator = "/", className, ...props }, ref) => {
    const itemStyles: React.CSSProperties = {
      display: "inline-flex",
      alignItems: "center",
      fontFamily: typography.caption.fontFamily.join(","),
      fontSize: typography.caption.fontSize,
      color: colors.textMuted,
    } as React.CSSProperties;

    const linkStyles: React.CSSProperties = {
      color: colors.bgAccent,
      textDecoration: "none",
      cursor: "pointer",
    } as React.CSSProperties;

    const separatorStyles: React.CSSProperties = {
      margin: `0 ${spacing[1]}`,
      color: colors.borderDefault,
    } as React.CSSProperties;

    return (
      <span ref={ref} className={className} style={{ ...itemStyles, fontSize: typography.caption.fontSize }} role="navigation" aria-label="Breadcrumb" {...props}>
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <span key={item.label} style={{ display: "inline-flex", alignItems: "center" }}>
              {item.href || item.onClick ? (
                <a
                  href={item.href}
                  onClick={item.onClick}
                  style={linkStyles}
                  role="link"
                  aria-current={isLast ? "page" : undefined}
                >
                  {item.label}
                </a>
              ) : (
                <span style={{ color: colors.textPrimary }}>{item.label}</span>
              )}
              {!isLast && <span style={separatorStyles}>{separator}</span>}
            </span>
          );
        })}
      </span>
    );
  }
);

Breadcrumb.displayName = "Breadcrumb";

export default Breadcrumb;