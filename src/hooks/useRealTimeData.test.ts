import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useRealTimeData, useDebounce, useLocalStorage } from './useRealTimeData';

describe('useRealTimeData', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('应该初始时处于加载状态', () => {
    const fetchData = vi.fn().mockImplementation(() => new Promise(() => {}));
    const { result } = renderHook(() => useRealTimeData({ fetchData }));

    expect(result.current.loading).toBe(true);
    expect(result.current.data).toBe(null);
  });

  it('应该成功获取数据', async () => {
    const mockData = { value: 42 };
    const fetchData = vi.fn().mockResolvedValue(mockData);
    
    const { result } = renderHook(() => useRealTimeData({ fetchData }));

    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    expect(result.current.data).toEqual(mockData);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it('应该处理错误', async () => {
    const error = new Error('Fetch failed');
    const fetchData = vi.fn().mockRejectedValue(error);
    const onError = vi.fn();
    
    const { result } = renderHook(() => 
      useRealTimeData({ fetchData, onError })
    );

    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    expect(result.current.error).toEqual(error);
    expect(onError).toHaveBeenCalledWith(error);
  });

  it('应该支持暂停和恢复', async () => {
    const fetchData = vi.fn().mockResolvedValue({ value: 1 });
    
    const { result } = renderHook(() => 
      useRealTimeData({ fetchData, interval: 5000 })
    );

    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    act(() => {
      result.current.pause();
    });

    expect(result.current.data).not.toBeNull();

    act(() => {
      result.current.resume();
    });

    expect(result.current.data).not.toBeNull();
  });

  it('应该支持手动刷新', async () => {
    const fetchData = vi.fn().mockResolvedValue({ value: 1 });
    
    const { result } = renderHook(() => 
      useRealTimeData({ fetchData, interval: 5000 })
    );

    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    const callsBeforeRefetch = fetchData.mock.calls.length;

    await act(async () => {
      await result.current.refetch();
    });

    expect(fetchData.mock.calls.length).toBeGreaterThan(callsBeforeRefetch);
  });
});

describe('useDebounce', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('应该延迟更新值', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 500 } }
    );

    expect(result.current).toBe('initial');

    rerender({ value: 'updated', delay: 500 });
    
    act(() => {
      vi.advanceTimersByTime(250);
    });
    
    expect(result.current).toBe('initial');

    act(() => {
      vi.advanceTimersByTime(250);
    });
    
    expect(result.current).toBe('updated');
  });
});

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('应该从 localStorage 读取初始值', () => {
    localStorage.setItem('test-key', JSON.stringify('stored-value'));
    
    const { result } = renderHook(() => 
      useLocalStorage('test-key', 'default')
    );

    expect(result.current[0]).toBe('stored-value');
  });

  it('应该使用默认值当 localStorage 为空', () => {
    const { result } = renderHook(() => 
      useLocalStorage('test-key', 'default')
    );

    expect(result.current[0]).toBe('default');
  });

  it('应该更新 localStorage', () => {
    const { result } = renderHook(() => 
      useLocalStorage('test-key', 'default')
    );

    act(() => {
      result.current[1]('new-value');
    });

    expect(result.current[0]).toBe('new-value');
    expect(localStorage.getItem('test-key')).toBe(JSON.stringify('new-value'));
  });
});
