import { forwardRef } from "react";
import {
  colors,
  radii,
  spacing,
  typography,
} from "@/tokens";

interface AvatarProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  size?: "sm" | "md" | "lg";
  status?: "online" | "offline" | "busy" | null;
}

const sizeStyles: Record<string, React.CSSProperties> = {
  sm: {
    width: spacing[6],
    height: spacing[6],
    fontSize: "11px",
  },
  md: {
    width: spacing[8],
    height: spacing[8],
    fontSize: "13px",
  },
  lg: {
    width: spacing[10],
    height: spacing[10],
    fontSize: typography.h3.fontSize,
  },
} as const;

export const Avatar = forwardRef<HTMLImageElement, AvatarProps>(
  ({
    size = "md",
    status,
    className,
    ...props
  }, ref) => {
    const styles: React.CSSProperties = {
      width: sizeStyles[size].width,
      height: sizeStyles[size].height,
      borderRadius: radii.full,
      backgroundColor: colors.bgSubtle,
      color: colors.textMuted,
      fontFamily: typography.h4.fontFamily.join(","),
      fontSize: sizeStyles[size].fontSize as string,
      fontWeight: typography.h4.fontWeight,
      lineHeight: sizeStyles[size].height,
      objectFit: "cover",
      ...props.style,
    } as React.CSSProperties;

    return (
      <span
        style={{
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        className={className}
      >
        <img
          ref={ref}
          style={styles}
          {...props}
        />
        {status && (
          <span
            style={{
              position: "absolute",
              bottom: "0",
              right: "0",
              width: "8px",
              height: "8px",
              borderRadius: radii.full,
              borderStyle: "solid",
              borderWidth: "2px",
              borderColor: colors.bgSurface,
              backgroundColor:
                status === "online"
                  ? colors.statusHealthyText
                  : status === "offline"
                    ? colors.textMuted
                    : colors.statusFiringText,
            }}
            aria-label={status}
          />
        )}
      </span>
    );
  }
);

Avatar.displayName = "Avatar";

export default Avatar;
