import { forwardRef } from "react";
import { colors, radii, spacing, typography } from "@/tokens";

interface PodProps extends React.HTMLAttributes<HTMLDivElement> {
  status?: "running" | "pending" | "error";
  name?: string;
  namespace?: string;
  node?: string;
}

const statusStyles: Record<string, React.CSSProperties> = {
  running: { backgroundColor: colors.statusHealthyBg, color: colors.statusHealthyText },
  pending: { backgroundColor: colors.statusAckBg, color: colors.statusAckText },
  error: { backgroundColor: colors.statusFiringBg, color: colors.statusFiringText },
} as const;

export const Pod = forwardRef<HTMLDivElement, PodProps>(
  ({ status = "running", name, namespace, node, ...props }, ref) => {
    const styles: React.CSSProperties = {
      padding: spacing[2],
      borderRadius: radii.sm,
      backgroundColor: colors.bgSubtle,
    } as React.CSSProperties;

    return (
      <div ref={ref} style={styles} {...props}>
        <div style={{ fontWeight: typography.h4.fontWeight, color: colors.textPrimary }}>{name}</div>
        <div style={{ fontSize: typography.caption.fontSize, color: colors.textMuted }}>{namespace}</div>
        <span style={{ ...statusStyles[status], borderRadius: radii.full, fontSize: typography.caption.fontSize, padding: `${spacing[0]} ${spacing[2]}` }}>{status}</span>
      </div>
    );
  }
);

Pod.displayName = "Pod";
export default Pod;