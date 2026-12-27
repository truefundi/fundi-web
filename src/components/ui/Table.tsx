import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './Button';

export function Table({
  children,
  minWidth = 720,
  stickyFirstColumn = false,
}: {
  children: React.ReactNode;
  /** Minimum table width in pixels. Use a larger value for dense matrices. */
  minWidth?: number;
  /** Keep the first column visible while scrolling horizontally. */
  stickyFirstColumn?: boolean;
}) {
  return (
    <div className="overflow-x-auto">
      <table
        className={cn(
          'w-full border-separate border-spacing-0 text-left text-sm',
          stickyFirstColumn &&
            '[&_td:first-child]:sticky [&_td:first-child]:left-0 [&_td:first-child]:z-10 [&_td:first-child]:bg-white dark:[&_td:first-child]:bg-[#16181d] [&_th:first-child]:sticky [&_th:first-child]:left-0 [&_th:first-child]:z-20 [&_th:first-child]:bg-slate-50 dark:[&_th:first-child]:bg-[#0c0d0f] [&_tbody_tr:hover>td:first-child]:bg-slate-50 dark:[&_tbody_tr:hover>td:first-child]:bg-[#1e2128] [&_tbody_tr:focus>td:first-child]:bg-slate-50 dark:[&_tbody_tr:focus>td:first-child]:bg-[#1e2128] [&_tbody_tr:hover>td:first-child]:shadow-[2px_0_0_0_rgba(0,0,0,0.02)]',
        )}
        style={{ minWidth }}
      >
        {children}
      </table>
    </div>
  );
}

export function Th({
  children,
  className,
  colSpan,
}: {
  children?: React.ReactNode;
  className?: string;
  colSpan?: number;
}) {
  return (
    <th
      scope="col"
      colSpan={colSpan}
      className={cn(
        'border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500',
        className,
      )}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  className,
  colSpan,
}: {
  children?: React.ReactNode;
  className?: string;
  colSpan?: number;
}) {
  return (
    <td
      colSpan={colSpan}
      className={cn('border-b border-slate-100 px-4 py-3 align-middle', className)}
    >
      {children}
    </td>
  );
}

/** Row that navigates on click and via Enter/Space. */
export function Tr({
  children,
  onClick,
  label,
  onMouseEnter,
  onFocus,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  label?: string;
  onMouseEnter?: React.MouseEventHandler<HTMLTableRowElement>;
  onFocus?: React.FocusEventHandler<HTMLTableRowElement>;
}) {
  return (
    <tr
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onFocus={onFocus}
      onKeyDown={(e) => {
        if (onClick && e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      tabIndex={onClick ? 0 : undefined}
      aria-label={label}
      className={cn(
        '[&:last-child>td]:border-b-0',
        onClick && 'cursor-pointer transition-colors hover:bg-slate-50 focus:bg-slate-50 focus:outline-none',
      )}
    >
      {children}
    </tr>
  );
}

export function TableSkeleton({ columns, rows = 5 }: { columns: number; rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <tr key={rowIndex} className="animate-pulse border-b border-slate-100">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <td key={colIndex} className="py-4 px-4">
              <div className="h-4 bg-slate-200 rounded w-3/4" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  disabled = false,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}) {
  if (total === 0 && page <= 1) return null;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3" aria-label="Pagination">
      {page > pageCount || total === 0 ? <p className="text-xs text-slate-500">No records on this page.</p> : <p className="text-xs text-slate-500">
        Showing <span className="font-semibold text-slate-900">{from}-{to}</span> of{' '}
        <span className="font-semibold text-slate-900">{total}</span>
      </p>}
      <div className="flex items-center gap-2">
        <Button variant="secondary" size="sm" onClick={() => onPageChange(Math.min(page - 1, pageCount))} disabled={disabled || page <= 1}>
          <ChevronLeft className="h-4 w-4" aria-hidden />
          Prev
        </Button>
        <span className="text-xs font-medium text-slate-500">
          {page} / {pageCount}
        </span>
        <Button variant="secondary" size="sm" onClick={() => onPageChange(page + 1)} disabled={disabled || page >= pageCount}>
          Next
          <ChevronRight className="h-4 w-4" aria-hidden />
        </Button>
      </div>
    </nav>
  );
}
