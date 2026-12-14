import { forwardRef } from "react";
import { colors, radii, spacing } from "@/tokens";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange?: (page: number) => void;
}

export const Pagination = forwardRef<HTMLDivElement, PaginationProps>(
  ({ currentPage = 1, totalPages = 1, onPageChange }, ref) => {
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);

    const pages = Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i);

    return (
      <nav ref={ref} aria-label="Pagination" style={{ display: "flex", alignItems: "center", gap: spacing[1] }}>
        {currentPage > 1 && (
          <button onClick={() => onPageChange?.(currentPage - 1)} style={{ padding: `${spacing[1]} ${spacing[3]}`, borderRadius: radii.sm, border: "1px solid", borderColor: colors.borderDefault, backgroundColor: colors.bgSurface, cursor: "pointer" }}>
            Previous
          </button>
        )}
        {pages.map((page) => (
          <button key={page} onClick={() => onPageChange?.(page)} style={{ padding: `${spacing[1]} ${spacing[2]}`, borderRadius: radii.sm, border: currentPage === page ? "2px solid" : "1px solid", borderColor: currentPage === page ? colors.bgAccent : colors.borderDefault, backgroundColor: currentPage === page ? colors.bgAccent : colors.bgSurface, cursor: "pointer" }}>
            {page}
          </button>
        ))}
        {currentPage < totalPages && (
          <button onClick={() => onPageChange?.(currentPage + 1)} style={{ padding: `${spacing[1]} ${spacing[3]}`, borderRadius: radii.sm, border: "1px solid", borderColor: colors.borderDefault, backgroundColor: colors.bgSurface, cursor: "pointer" }}>
            Next
          </button>
        )}
      </nav>
    );
  }
);

Pagination.displayName = "Pagination";

export default Pagination;