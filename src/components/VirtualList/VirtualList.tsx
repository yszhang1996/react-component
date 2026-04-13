import React, { useRef, useState, useEffect, useCallback, useMemo, forwardRef, useImperativeHandle } from 'react';
import './VirtualList.css';

export interface VirtualListProps<T> {
  data: T[];
  itemHeight: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  containerHeight?: number | string;
  overscan?: number;
  onScroll?: (scrollTop: number) => void;
  onReachEnd?: () => void;
  loading?: boolean;
  loadingComponent?: React.ReactNode;
  emptyComponent?: React.ReactNode;
  className?: string;
  itemClassName?: string;
  style?: React.CSSProperties;
}

export interface VirtualListRef {
  scrollTo: (index: number) => void;
  scrollToTop: () => void;
  scrollToBottom: () => void;
  getScrollTop: () => number;
}

function VirtualListInner<T>(
  {
    data,
    itemHeight,
    renderItem,
    containerHeight = 400,
    overscan = 3,
    onScroll,
    onReachEnd,
    loading = false,
    loadingComponent,
    emptyComponent,
    className = '',
    itemClassName = '',
    style = {},
  }: VirtualListProps<T>,
  ref: React.Ref<VirtualListRef>
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerClientHeight, setContainerClientHeight] = useState(0);

  const totalHeight = useMemo(() => data.length * itemHeight, [data.length, itemHeight]);

  const visibleRange = useMemo(() => {
    const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
    const visibleCount = Math.ceil(containerClientHeight / itemHeight) + overscan * 2;
    const endIndex = Math.min(data.length, startIndex + visibleCount);
    return { startIndex, endIndex };
  }, [scrollTop, itemHeight, containerClientHeight, overscan, data.length]);

  const visibleData = useMemo(() => {
    return data.slice(visibleRange.startIndex, visibleRange.endIndex);
  }, [data, visibleRange.startIndex, visibleRange.endIndex]);

  const offsetY = visibleRange.startIndex * itemHeight;

  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const newScrollTop = e.currentTarget.scrollTop;
      setScrollTop(newScrollTop);
      onScroll?.(newScrollTop);

      if (onReachEnd && containerRef.current) {
        const { scrollHeight, clientHeight } = containerRef.current;
        if (newScrollTop + clientHeight >= scrollHeight - itemHeight * 2) {
          onReachEnd();
        }
      }
    },
    [onScroll, onReachEnd, itemHeight]
  );

  useEffect(() => {
    if (containerRef.current) {
      setContainerClientHeight(containerRef.current.clientHeight);
    }
  }, []);

  useImperativeHandle(ref, () => ({
    scrollTo: (index: number) => {
      if (containerRef.current) {
        containerRef.current.scrollTop = index * itemHeight;
      }
    },
    scrollToTop: () => {
      if (containerRef.current) {
        containerRef.current.scrollTop = 0;
      }
    },
    scrollToBottom: () => {
      if (containerRef.current) {
        containerRef.current.scrollTop = totalHeight;
      }
    },
    getScrollTop: () => scrollTop,
  }), [itemHeight, totalHeight, scrollTop]);

  const containerStyle: React.CSSProperties = {
    height: typeof containerHeight === 'number' ? `${containerHeight}px` : containerHeight,
    ...style,
  };

  if (data.length === 0 && !loading) {
    return (
      <div className={`virtual-list-container ${className}`} style={containerStyle}>
        {emptyComponent || <div className="virtual-list-empty">暂无数据</div>}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`virtual-list-container ${className}`}
      style={containerStyle}
      onScroll={handleScroll}
      role="list"
      aria-label="虚拟列表"
    >
      <div className="virtual-list-phantom" style={{ height: totalHeight }} />
      <div
        className="virtual-list-content"
        style={{ transform: `translateY(${offsetY}px)` }}
      >
        {visibleData.map((item, index) => {
          const actualIndex = visibleRange.startIndex + index;
          return (
            <div
              key={actualIndex}
              className={`virtual-list-item ${itemClassName}`}
              style={{ height: itemHeight }}
              role="listitem"
              aria-posinset={actualIndex + 1}
              aria-setsize={data.length}
            >
              {renderItem(item, actualIndex)}
            </div>
          );
        })}
      </div>
      {loading && (
        <div className="virtual-list-loading">
          {loadingComponent || <div className="virtual-list-spinner">加载中...</div>}
        </div>
      )}
    </div>
  );
}

export const VirtualList = forwardRef(VirtualListInner) as <T>(
  props: VirtualListProps<T> & { ref?: React.Ref<VirtualListRef> }
) => React.ReactElement;

export default VirtualList;
