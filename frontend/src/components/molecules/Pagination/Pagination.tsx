import { forwardRef } from "react";
import { Button } from "@/components/atoms/Button";
import { colors, spacing, typography } from "@/tokens";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange?: (page: number) => void;
  showBoundary?: boolean;
}

export const Pagination = forwardRef<HTMLDivElement, PaginationProps>(
  ({ currentPage = 1, totalPages = 1, onPageChange, showBoundary = true }, ref) => {
    const pagesToShow = 2;
    const startPage = Math.max(1, currentPage - pagesToShow);
    const endPage = Math.min(totalPages, currentPage + pagesToShow);

    const pageButton = (page: number, label: string) => (
      <Button
        key={page}
        variant={currentPage === page ? "primary" : "ghost"}
        size="sm"
        onClick={() => onPageChange?.(page)}
        disabled={currentPage === page}
        aria-label={`Page ${page}`}
        style={{
          minWidth: "32px",
          height: "32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {label}
      </Button>
    );

    return (
      <nav ref={ref} aria-label="Pagination" style={{ display: "flex", alignItems: "center", gap: spacing[1] }}>
        {showBoundary && currentPage > 1 && pageButton(1, "First")}
        {currentPage > 1 && pageButton(currentPage - 1, "Previous")}
        {startPage > 1 && (
          <span style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }}>…</span>
        )}
        {Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i).map((page) =>
          pageButton(page, String(page))
        )}
        {endPage < totalPages && (
          <span style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }}>…</span>
        )}
        {currentPage < totalPages && pageButton(currentPage + 1, "Next")}
        {showBoundary && currentPage < totalPages && pageButton(totalPages, "Last")}
      </nav>
    );
  }
);

Pagination.displayName = "Pagination";

export default Pagination;