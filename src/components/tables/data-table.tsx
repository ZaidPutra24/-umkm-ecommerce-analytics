"use client";

import { ArrowDown, ArrowUp, ChevronsUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { EmptyState } from "@/components/dashboard/chart-card";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: "left" | "right" | "center";
  sortValue?: (row: T) => string | number;
  render: (row: T) => ReactNode;
  className?: string;
  headerClassName?: string;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  initialSort?: { key: string; direction: "asc" | "desc" };
  onRowClick?: (row: T) => void;
  pageSize?: number;
  pageSizeOptions?: number[];
  paginated?: boolean;
  emptyMessage?: string;
  footer?: ReactNode;
  dense?: boolean;
}

type Direction = "asc" | "desc";

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  initialSort,
  onRowClick,
  pageSize = 25,
  pageSizeOptions,
  paginated = false,
  emptyMessage = "Tidak ada baris yang cocok dengan filter aktif.",
  footer,
  dense = false,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(initialSort?.key ?? null);
  const [direction, setDirection] = useState<Direction>(initialSort?.direction ?? "desc");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(pageSize);

  const sorted = useMemo(() => {
    if (!sortKey) return rows;
    const column = columns.find((item) => item.key === sortKey);
    if (!column?.sortValue) return rows;
    const accessor = column.sortValue;
    return [...rows].sort((a, b) => {
      const left = accessor(a);
      const right = accessor(b);
      if (typeof left === "number" && typeof right === "number") {
        return direction === "asc" ? left - right : right - left;
      }
      const compared = String(left).localeCompare(String(right), "id", { numeric: true });
      return direction === "asc" ? compared : -compared;
    });
  }, [rows, columns, sortKey, direction]);

  const totalPages = paginated ? Math.max(1, Math.ceil(sorted.length / size)) : 1;
  const safePage = Math.min(page, totalPages);
  const visible = paginated ? sorted.slice((safePage - 1) * size, safePage * size) : sorted;
  const start = sorted.length === 0 ? 0 : (safePage - 1) * size + 1;
  const end = Math.min(safePage * size, sorted.length);

  const toggleSort = (column: DataTableColumn<T>) => {
    if (!column.sortValue) return;
    setPage(1);
    if (sortKey === column.key) {
      setDirection((previous) => (previous === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(column.key);
      setDirection("desc");
    }
  };

  if (rows.length === 0) {
    return <EmptyState message={emptyMessage} height={180} />;
  }

  return (
    <div>
      <Table>
        <TableHeader className="sticky top-0 z-10">
          <TableRow className="hover:bg-transparent">
            {columns.map((column) => {
              const sortable = Boolean(column.sortValue);
              const isSorted = sortKey === column.key;
              return (
                <TableHead
                  key={column.key}
                  className={cn(
                    column.align === "right" && "text-right",
                    column.align === "center" && "text-center",
                    column.headerClassName,
                  )}
                  aria-sort={
                    isSorted ? (direction === "asc" ? "ascending" : "descending") : undefined
                  }
                >
                  {sortable ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(column)}
                      className={cn(
                        "inline-flex items-center gap-1 whitespace-nowrap uppercase tracking-wide transition-colors hover:text-slate-700",
                        column.align === "right" && "flex-row-reverse",
                        isSorted && "text-slate-700",
                      )}
                    >
                      {column.header}
                      {isSorted ? (
                        direction === "asc" ? (
                          <ArrowUp className="h-3 w-3" />
                        ) : (
                          <ArrowDown className="h-3 w-3" />
                        )
                      ) : (
                        <ChevronsUpDown className="h-3 w-3 opacity-40" />
                      )}
                    </button>
                  ) : (
                    column.header
                  )}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.map((row) => (
            <TableRow
              key={getRowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(onRowClick && "cursor-pointer focus-within:bg-slate-50")}
              tabIndex={onRowClick ? 0 : undefined}
              onKeyDown={
                onRowClick
                  ? (event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onRowClick(row);
                      }
                    }
                  : undefined
              }
            >
              {columns.map((column) => (
                <TableCell
                  key={column.key}
                  className={cn(
                    column.align === "right" && "text-right tnum",
                    column.align === "center" && "text-center",
                    dense ? "py-1.5" : undefined,
                    column.className,
                  )}
                >
                  {column.render(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {footer ? <div className="border-t border-border px-3 py-2">{footer}</div> : null}

      {paginated ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-3 py-2.5">
          <p className="text-[11px] text-slate-500">
            {formatNumber(start)}–{formatNumber(end)} dari {formatNumber(sorted.length)} baris
          </p>
          <div className="flex items-center gap-1.5">
            {pageSizeOptions ? (
              <Select
                aria-label="Baris per halaman"
                value={String(size)}
                onChange={(event) => {
                  setSize(Number(event.target.value));
                  setPage(1);
                }}
                className="h-7 w-[92px] text-[11px]"
                wrapperClassName="w-[92px]"
              >
                {pageSizeOptions.map((option) => (
                  <option key={option} value={option}>
                    {option} / hal
                  </option>
                ))}
              </Select>
            ) : null}
            <button
              type="button"
              onClick={() => setPage((previous) => Math.max(1, previous - 1))}
              disabled={safePage <= 1}
              aria-label="Halaman sebelumnya"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-slate-500 transition-colors hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-14 text-center text-[11px] text-slate-500">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((previous) => Math.min(totalPages, previous + 1))}
              disabled={safePage >= totalPages}
              aria-label="Halaman berikutnya"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-slate-500 transition-colors hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
