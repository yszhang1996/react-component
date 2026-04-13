import { memo, useState, useMemo, useCallback } from 'react';
import { TableRow, TableColumn } from '../../types';
import styles from './DataTable.module.css';

interface DataTableProps {
  columns: TableColumn[];
  data: TableRow[];
  pageSize?: number;
  sortable?: boolean;
  selectable?: boolean;
  onRowClick?: (row: TableRow) => void;
  onSelectionChange?: (selectedIds: string[]) => void;
  emptyMessage?: string;
  loading?: boolean;
}

function DataTableComponent({
  columns,
  data,
  pageSize = 10,
  sortable = true,
  selectable = false,
  onRowClick,
  onSelectionChange,
  emptyMessage = '暂无数据',
  loading = false
}: DataTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

  const sortedData = useMemo(() => {
    if (!sortConfig) return data;

    return [...data].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
      }

      const aString = String(aValue);
      const bString = String(bValue);
      return sortConfig.direction === 'asc' 
        ? aString.localeCompare(bString) 
        : bString.localeCompare(aString);
    });
  }, [data, sortConfig]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return sortedData.slice(startIndex, startIndex + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const totalPages = Math.ceil(data.length / pageSize);

  const handleSort = useCallback((key: string) => {
    if (!sortable) return;

    setSortConfig(prev => {
      if (prev?.key === key) {
        return prev.direction === 'asc' 
          ? { key, direction: 'desc' }
          : null;
      }
      return { key, direction: 'asc' };
    });
  }, [sortable]);

  const handleSelectAll = useCallback((checked: boolean) => {
    if (checked) {
      const allIds = new Set(data.map(row => row.id));
      setSelectedRows(allIds);
      onSelectionChange?.(Array.from(allIds));
    } else {
      setSelectedRows(new Set());
      onSelectionChange?.([]);
    }
  }, [data, onSelectionChange]);

  const handleSelectRow = useCallback((id: string, checked: boolean) => {
    setSelectedRows(prev => {
      const newSet = new Set(prev);
      if (checked) {
        newSet.add(id);
      } else {
        newSet.delete(id);
      }
      onSelectionChange?.(Array.from(newSet));
      return newSet;
    });
  }, [onSelectionChange]);

  const handleRowClick = useCallback((row: TableRow) => {
    onRowClick?.(row);
  }, [onRowClick]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent, row: TableRow) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onRowClick?.(row);
    }
  }, [onRowClick]);

  if (loading) {
    return (
      <div className={styles.container} role="status" aria-label="加载中">
        <div className={styles.loading}>
          <div className={styles.spinner} />
          <span>加载中...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.tableWrapper} role="region" aria-label="数据表格">
        <table className={styles.table}>
          <thead>
            <tr>
              {selectable && (
                <th className={styles.checkboxCell}>
                  <input
                    type="checkbox"
                    checked={selectedRows.size === data.length && data.length > 0}
                    ref={input => {
                      if (input) {
                        input.indeterminate = selectedRows.size > 0 && selectedRows.size < data.length;
                      }
                    }}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    aria-label="全选"
                  />
                </th>
              )}
              {columns.map(column => (
                <th
                  key={column.key}
                  className={`${styles.headerCell} ${column.sortable !== false && sortable ? styles.sortable : ''}`}
                  style={{ width: column.width, textAlign: column.align }}
                  onClick={() => column.sortable !== false && handleSort(column.key)}
                  aria-sort={
                    sortConfig?.key === column.key
                      ? sortConfig.direction === 'asc' ? 'ascending' : 'descending'
                      : 'none'
                  }
                >
                  <div className={styles.headerContent}>
                    <span>{column.label}</span>
                    {sortConfig?.key === column.key && (
                      <span className={styles.sortIcon} aria-hidden="true">
                        {sortConfig.direction === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td 
                  colSpan={columns.length + (selectable ? 1 : 0)} 
                  className={styles.emptyCell}
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              paginatedData.map(row => (
                <tr
                  key={row.id}
                  className={`${styles.row} ${onRowClick ? styles.clickable : ''} ${selectedRows.has(row.id) ? styles.selected : ''}`}
                  onClick={() => handleRowClick(row)}
                  onKeyDown={(e) => handleKeyDown(e, row)}
                  tabIndex={onRowClick ? 0 : undefined}
                  role={onRowClick ? 'button' : undefined}
                  aria-selected={selectedRows.has(row.id)}
                >
                  {selectable && (
                    <td className={styles.checkboxCell} onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selectedRows.has(row.id)}
                        onChange={(e) => handleSelectRow(row.id, e.target.checked)}
                        aria-label={`选择行 ${row.id}`}
                      />
                    </td>
                  )}
                  {columns.map(column => (
                    <td
                      key={column.key}
                      className={styles.cell}
                      style={{ textAlign: column.align }}
                    >
                      {row[column.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className={styles.pagination} role="navigation" aria-label="分页导航">
          <button
            className={styles.pageButton}
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            aria-label="上一页"
          >
            ‹
          </button>
          
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              className={`${styles.pageButton} ${page === currentPage ? styles.active : ''}`}
              onClick={() => setCurrentPage(page)}
              aria-label={`第 ${page} 页`}
              aria-current={page === currentPage ? 'page' : undefined}
            >
              {page}
            </button>
          ))}
          
          <button
            className={styles.pageButton}
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            aria-label="下一页"
          >
            ›
          </button>
        </div>
      )}
    </div>
  );
}

export const DataTable = memo(DataTableComponent);
