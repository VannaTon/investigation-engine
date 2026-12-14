import { forwardRef } from "react";
import { colors, spacing } from "@/tokens";

export type IconSize = "sm" | "md" | "lg";

interface IconProps extends React.SVGProps<SVGSVGElement> {
  name: string;
  size?: IconSize;
  color?: string;
}

const sizeMap: Record<IconSize, string> = {
  sm: spacing[4],
  md: spacing[6],
  lg: spacing[8],
} as const;

export const Icon = forwardRef<SVGSVGElement, IconProps>(
  ({ name, size = "md", color, ...props }, ref) => {
    const styles: React.CSSProperties = {
      width: sizeMap[size],
      height: sizeMap[size],
      color: color || colors.textPrimary,
    } as React.CSSProperties;

    return (
      <svg
        ref={ref}
        className="lucide-icon"
        style={styles}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
      />
    );
  }
);

Icon.displayName = "Icon";

export default Icon;
