import type { FC } from 'react';
import { useState } from 'react';
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon } from '@heroicons/react/20/solid';
import { useI18n } from '../i18n';

export interface Column<T = any> {
  key: string;
  title: string;
  render?: (value: any, item: T, index: number) => React.ReactNode;
  sortable?: boolean;
  sortValue?: (item: T) => number | string; // Function to get the value for sorting
  className?: string;
  headerClassName?: string;
}

export interface DataTableProps<T = any> {
  data: T[];
  columns: Column<T>[];
  itemsPerPage?: number;
  showPagination?: boolean;
  showPageInput?: boolean;
  className?: string;
  emptyMessage?: string;
  onRowClick?: (item: T, index: number) => void;
}

export const DataTable: FC<DataTableProps> = ({
  data,
  columns,
  itemsPerPage = 10,
  showPagination = true,
  className = '',
  emptyMessage = '—',
  onRowClick
}) => {
  const { t } = useI18n();
  const [currentPage, setCurrentPage] = useState(1);
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Pagination
  const totalPages = Math.ceil(data.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = data.slice(startIndex, endIndex);

  // Sorting
  const handleSort = (columnKey: string) => {
    if (sortColumn === columnKey) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(columnKey);
      setSortDirection('asc');
    }
  };

  const sortedData = sortColumn ? [...data].sort((a, b) => {
    const column = columns.find(col => col.key === sortColumn);
    let aValue: any;
    let bValue: any;

    // Use sortValue function if provided, otherwise use the key value
    if (column?.sortValue) {
      aValue = column.sortValue(a);
      bValue = column.sortValue(b);
    } else {
      aValue = a[sortColumn];
      bValue = b[sortColumn];
    }

    // Handle null/undefined values
    if (aValue == null && bValue == null) return 0;
    if (aValue == null) return sortDirection === 'asc' ? 1 : -1;
    if (bValue == null) return sortDirection === 'asc' ? -1 : 1;

    // Compare values
    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  }) : data;

  const finalData = sortColumn ? sortedData.slice(startIndex, endIndex) : currentData;

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      const start = Math.max(1, currentPage - 2);
      const end = Math.min(totalPages, currentPage + 2);

      if (start > 1) {
        pages.push(1);
        if (start > 2) pages.push('...');
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (end < totalPages) {
        if (end < totalPages - 1) pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  if (data.length === 0) {
    return (
      <div className={`panel px-5 py-8 text-sm text-ink-2 ${className}`}>
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className={`panel overflow-hidden ${className}`}>
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((column) => {
                const isSorted = sortColumn === column.key;
                return (
                  <th
                    key={column.key}
                    className={column.headerClassName || ''}
                    aria-sort={isSorted ? (sortDirection === 'asc' ? 'ascending' : 'descending') : undefined}
                  >
                    {column.sortable ? (
                      <button
                        type="button"
                        onClick={() => handleSort(column.key)}
                        className="inline-flex items-center gap-1.5 uppercase tracking-[0.08em] hover:text-ink"
                      >
                        {column.title}
                        <span className="flex flex-col" aria-hidden="true">
                          <ChevronUpIcon className={`h-3 w-3 ${isSorted && sortDirection === 'asc' ? 'text-ink' : 'text-line-strong'}`} />
                          <ChevronDownIcon className={`-mt-1 h-3 w-3 ${isSorted && sortDirection === 'desc' ? 'text-ink' : 'text-line-strong'}`} />
                        </span>
                      </button>
                    ) : column.title}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {finalData.map((item, index) => (
              <tr
                key={index}
                className={onRowClick ? 'cursor-pointer' : ''}
                onClick={() => onRowClick?.(item, index)}
              >
                {columns.map((column) => (
                  <td key={column.key} className={column.className || ''}>
                    {column.render
                      ? column.render(item[column.key], item, startIndex + index)
                      : item[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showPagination && totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-sunken/60 px-4 py-2.5">
          <div className="text-[13px] tabular-nums text-ink-2">
            {t('table.results')}: {startIndex + 1}–{Math.min(endIndex, data.length)} / {data.length}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label={t('test.previous')}
              className="btn btn-ghost btn-icon btn-sm"
            >
              <ChevronLeftIcon className="h-4 w-4" />
            </button>

            {getPageNumbers().map((pageNum, index) => (
              typeof pageNum === 'number' ? (
                <button
                  key={index}
                  type="button"
                  onClick={() => handlePageChange(pageNum)}
                  aria-current={currentPage === pageNum ? 'page' : undefined}
                  className={`h-8 min-w-[32px] rounded px-2 text-[13px] font-semibold tabular-nums ${currentPage === pageNum
                    ? 'bg-ink text-surface'
                    : 'text-ink-2 hover:bg-sunken hover:text-ink'}`}
                >
                  {pageNum}
                </button>
              ) : (
                <span key={index} className="px-1 text-ink-3">…</span>
              )
            ))}

            <button
              type="button"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              aria-label={t('test.next')}
              className="btn btn-ghost btn-icon btn-sm"
            >
              <ChevronRightIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
