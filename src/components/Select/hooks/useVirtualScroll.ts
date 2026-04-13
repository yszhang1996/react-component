import { useState, useCallback, useRef, useEffect, useMemo } from 'react'

interface UseVirtualScrollOptions {
  itemHeight: number
  containerHeight: number
  totalItems: number
  overscan?: number
}

export function useVirtualScroll({
  itemHeight,
  containerHeight,
  totalItems,
  overscan = 3
}: UseVirtualScrollOptions) {
  const [scrollTop, setScrollTop] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)

  const { startIndex, endIndex, totalHeight, offsetY } = useMemo(() => {
    const visibleCount = Math.ceil(containerHeight / itemHeight) + overscan * 2
    const start = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan)
    const end = Math.min(totalItems, start + visibleCount)

    return {
      startIndex: start,
      endIndex: end,
      totalHeight: totalItems * itemHeight,
      offsetY: start * itemHeight
    }
  }, [itemHeight, containerHeight, totalItems, overscan, scrollTop])

  const handleScroll = useCallback(() => {
    if (containerRef.current) {
      setScrollTop(containerRef.current.scrollTop)
    }
  }, [])

  useEffect(() => {
    const container = containerRef.current
    if (container) {
      container.addEventListener('scroll', handleScroll, { passive: true })
      return () => container.removeEventListener('scroll', handleScroll)
    }
  }, [handleScroll])

  const scrollToIndex = useCallback((index: number) => {
    if (containerRef.current) {
      containerRef.current.scrollTop = index * itemHeight
    }
  }, [itemHeight])

  return {
    containerRef,
    startIndex,
    endIndex,
    totalHeight,
    offsetY,
    scrollToIndex
  }
}
