import { useVirtualScroll } from './hooks/useVirtualScroll'

interface VirtualListProps<T> {
  items: T[]
  itemHeight: number
  containerHeight: number
  renderItem: (item: T, index: number) => React.ReactNode
}

export function VirtualList<T>({ items, itemHeight, containerHeight, renderItem }: VirtualListProps<T>) {
  const { containerRef, startIndex, endIndex, totalHeight, offsetY } = useVirtualScroll({
    itemHeight,
    containerHeight,
    totalItems: items.length
  })

  const visibleItems = items.slice(startIndex, endIndex)

  return (
    <div
      ref={containerRef}
      style={{
        height: Math.min(containerHeight, items.length * itemHeight),
        overflow: 'auto',
        position: 'relative'
      }}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        <div style={{ transform: `translateY(${offsetY}px)` }}>
          {visibleItems.map((item, idx) => (
            <div key={startIndex + idx} style={{ height: itemHeight }}>
              {renderItem(item, startIndex + idx)}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
