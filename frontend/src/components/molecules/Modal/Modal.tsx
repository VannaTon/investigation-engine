import { forwardRef, useEffect, useCallback } from "react";
import { Button } from "@/components/atoms/Button";
import { colors, radii, spacing, typography, zIndex } from "@/tokens";

export type ModalSize = "sm" | "md" | "lg" | "xl";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: ModalSize;
  children?: React.ReactNode;
  showCloseButton?: boolean;
}

const sizeStyles: Record<ModalSize, React.CSSProperties> = {
  sm: { width: "400px", maxWidth: "90vw" },
  md: { width: "600px", maxWidth: "90vw" },
  lg: { width: "800px", maxWidth: "90vw" },
  xl: { width: "1000px", maxWidth: "95vw" },
} as const;

export const Modal = forwardRef<HTMLDivElement, ModalProps>(
  ({ isOpen, onClose, title, size = "md", children, showCloseButton = true }, ref) => {
    const handleKeyDown = useCallback((e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    }, [onClose]);

    useEffect(() => {
      if (isOpen) {
        document.addEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "hidden";
      }
      return () => {
        document.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "";
      };
    }, [isOpen, handleKeyDown]);

    if (!isOpen) return null;

    const modalStyles: React.CSSProperties = {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: zIndex.modal,
    } as React.CSSProperties;

    const overlayStyles: React.CSSProperties = {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgb(0 0 0 / 0.5)",
      backdropFilter: "blur(4px)",
    } as React.CSSProperties;

    const contentStyles: React.CSSProperties = {
      backgroundColor: colors.bgSurface,
      borderRadius: radii.lg,
      boxShadow: "var(--shadow-3)",
      ...sizeStyles[size],
      maxHeight: "90vh",
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      position: "relative",
    } as React.CSSProperties;

    const headerStyles: React.CSSProperties = {
      padding: spacing[4],
      borderBottom: "1px solid",
      borderColor: colors.borderDefault,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
    } as React.CSSProperties;

    const bodyStyles: React.CSSProperties = {
      padding: spacing[4],
      overflowY: "auto",
      flex: 1,
    } as React.CSSProperties;

    return (
      <div ref={ref} style={modalStyles} role="dialog" aria-modal="true" aria-label={title || "Dialog"}>
        <div style={overlayStyles} onClick={onClose} />
        <div style={contentStyles}>
          {title || showCloseButton && (
            <div style={headerStyles}>
              {title && (
                <h3 style={{ fontSize: typography.h4.fontSize, fontWeight: typography.h4.fontWeight, color: colors.textPrimary, margin: 0 }}>
                  {title}
                </h3>
              )}
              {showCloseButton && (
                <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close">
                  <span style={{ fontSize: "20px", lineHeight: "1" }}>&times;</span>
                </Button>
              )}
            </div>
          )}
          <div style={bodyStyles}>{children}</div>
        </div>
      </div>
    );
  }
);

Modal.displayName = "Modal";

export default Modal;