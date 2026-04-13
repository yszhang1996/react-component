import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useVirtualScroll } from '../hooks/useVirtualScroll'

describe('useVirtualScroll Hook', () => {
  it('应该正确计算初始可见范围', () => {
    const { result } = renderHook(() =>
      useVirtualScroll({
        itemHeight: 40,
        containerHeight: 200,
        totalItems: 100,
        overscan: 0
      })
    )

    expect(result.current.startIndex).toBe(0)
    expect(result.current.endIndex).toBe(5)
    expect(result.current.totalHeight).toBe(4000)
  })

  it('应该包含 overscan 项目', () => {
    const { result } = renderHook(() =>
      useVirtualScroll({
        itemHeight: 40,
        containerHeight: 200,
        totalItems: 100,
        overscan: 3
      })
    )

    expect(result.current.endIndex - result.current.startIndex).toBeGreaterThan(5)
  })

  it('totalHeight 应该正确计算', () => {
    const { result } = renderHook(() =>
      useVirtualScroll({
        itemHeight: 50,
        containerHeight: 200,
        totalItems: 50,
        overscan: 0
      })
    )

    expect(result.current.totalHeight).toBe(2500)
  })
})
