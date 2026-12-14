import { forwardRef } from "react";
import { colors, spacing, typography } from "@/tokens";

export type TableSize = "sm" | "md" | "lg";
export type RowSelection = "none" | "single" | "multiple";

export interface Column {
  key: string;
  label: string;
  sortable?: boolean;
}

interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
  columns: Column[];
  data: Record<string, unknown>[];
  size?: TableSize;
  rowSelection?: RowSelection;
  loading?: boolean;
  empty?: boolean;
  onRowSelect?: (rowId: string | number) => void;
  onSort?: (key: string) => void;
}

const sizeStyles: Record<TableSize, React.CSSProperties> = {
  sm: { fontSize: "12px", padding: `${spacing[1]} ${spacing[2]}` },
  md: { fontSize: typography.body.fontSize, padding: `${spacing[2]} ${spacing[3]}` },
  lg: { fontSize: typography.h4.fontSize, padding: `${spacing[3]} ${spacing[4]}` },
} as const;

export const Table = forwardRef<HTMLTableElement, TableProps>(
  ({ columns, data, size = "md", rowSelection = "none", loading = false, empty = false, onRowSelect, onSort, className, ...props }, ref) => {
    const styles: React.CSSProperties = {
      width: "100%",
      borderCollapse: "collapse",
      fontFamily: typography.body.fontFamily.join(","),
      ...sizeStyles[size],
    } as React.CSSProperties;

    if (loading) {
      return (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: spacing[8] }}>
          <div style={{ width: "20px", height: "20px", border: "3px solid", borderColor: colors.borderDefault, borderTopColor: colors.bgAccent, borderRadius: "50%", animation: "spin 1s linear infinite" }} />
          <span style={{ marginLeft: spacing[2], color: colors.textMuted }}>Loading...</span>
        </div>
      );
    }

    if (empty || data.length === 0) {
      return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: spacing[8], color: colors.textMuted }}>
          <p>No data available</p>
        </div>
      );
    }

    return (
      <table ref={ref} className={className} style={styles} {...props}>
        <thead>
          <tr>
            {rowSelection !== "none" && <th style={{ padding: sizeStyles[size].padding, textAlign: "left" }} />}
            {columns.map((col) => (
              <th
                key={col.key}
                style={{
                  padding: sizeStyles[size].padding,
                  textAlign: "left",
                  borderBottom: "1px solid",
                  borderColor: colors.borderDefault,
                  cursor: col.sortable ? "pointer" : "default",
                  fontWeight: typography.h4.fontWeight,
                  color: colors.textPrimary,
                }}
                onClick={() => col.sortable && onSort?.(col.key)}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} style={{ borderBottom: "1px solid", borderColor: colors.borderDefault }}>
              {rowSelection !== "none" && (
                <td style={{ padding: sizeStyles[size].padding }}>
                  <input type="checkbox" onChange={() => onRowSelect?.(String(row.id ?? i))} />
                </td>
              )}
              {columns.map((col) => (
                <td key={col.key} style={{ padding: sizeStyles[size].padding }}>
                  {String(row[col.key] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
);

Table.displayName = "Table";

export default Table;