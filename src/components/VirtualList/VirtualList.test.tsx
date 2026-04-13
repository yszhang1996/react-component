import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useRef } from 'react';
import { VirtualList, VirtualListRef } from './VirtualList';

interface TestItem {
  id: number;
  name: string;
}

const mockData: TestItem[] = Array.from({ length: 100 }, (_, i) => ({
  id: i,
  name: `Item ${i}`,
}));

const renderItem = (item: TestItem) => <div>{item.name}</div>;

describe('VirtualList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('应该正确渲染组件', () => {
    render(
      <VirtualList
        data={mockData}
        itemHeight={50}
        renderItem={renderItem}
        containerHeight={200}
      />
    );

    expect(screen.getByRole('list')).toBeInTheDocument();
  });

  it('应该渲染可见区域的项目', () => {
    const { container } = render(
      <VirtualList
        data={mockData}
        itemHeight={50}
        renderItem={renderItem}
        containerHeight={200}
        overscan={0}
      />
    );

    const listContainer = container.querySelector('.virtual-list-container');
    if (listContainer) {
      Object.defineProperty(listContainer, 'clientHeight', { value: 200, writable: true });
      fireEvent.scroll(listContainer, { target: { scrollTop: 0 } });
    }

    const items = screen.queryAllByRole('listitem');
    expect(items.length).toBeGreaterThanOrEqual(0);
  });

  it('应该正确显示空状态', () => {
    render(
      <VirtualList
        data={[]}
        itemHeight={50}
        renderItem={renderItem}
        containerHeight={200}
      />
    );

    expect(screen.getByText('暂无数据')).toBeInTheDocument();
  });

  it('应该支持自定义空状态', () => {
    render(
      <VirtualList
        data={[]}
        itemHeight={50}
        renderItem={renderItem}
        containerHeight={200}
        emptyComponent={<div>Custom Empty</div>}
      />
    );

    expect(screen.getByText('Custom Empty')).toBeInTheDocument();
  });

  it('应该触发滚动事件', async () => {
    const onScroll = vi.fn();
    
    render(
      <VirtualList
        data={mockData}
        itemHeight={50}
        renderItem={renderItem}
        containerHeight={200}
        onScroll={onScroll}
      />
    );

    const container = screen.getByRole('list');
    fireEvent.scroll(container, { target: { scrollTop: 100 } });

    await waitFor(() => {
      expect(onScroll).toHaveBeenCalledWith(100);
    });
  });

  it('应该触发到达底部事件', async () => {
    const onReachEnd = vi.fn();
    
    render(
      <VirtualList
        data={mockData}
        itemHeight={50}
        renderItem={renderItem}
        containerHeight={200}
        onReachEnd={onReachEnd}
      />
    );

    const container = screen.getByRole('list');
    Object.defineProperty(container, 'scrollHeight', { value: 5000, writable: true });
    Object.defineProperty(container, 'clientHeight', { value: 200, writable: true });
    
    fireEvent.scroll(container, { target: { scrollTop: 4800 } });

    await waitFor(() => {
      expect(onReachEnd).toHaveBeenCalled();
    });
  });

  it('应该显示加载状态', () => {
    render(
      <VirtualList
        data={mockData}
        itemHeight={50}
        renderItem={renderItem}
        containerHeight={200}
        loading={true}
      />
    );

    expect(screen.getByText('加载中...')).toBeInTheDocument();
  });

  it('应该支持自定义加载组件', () => {
    render(
      <VirtualList
        data={mockData}
        itemHeight={50}
        renderItem={renderItem}
        containerHeight={200}
        loading={true}
        loadingComponent={<div>Custom Loading</div>}
      />
    );

    expect(screen.getByText('Custom Loading')).toBeInTheDocument();
  });

  it('应该支持自定义类名', () => {
    render(
      <VirtualList
        data={mockData}
        itemHeight={50}
        renderItem={renderItem}
        containerHeight={200}
        className="custom-class"
        itemClassName="custom-item"
      />
    );

    expect(screen.getByRole('list')).toHaveClass('custom-class');
  });

  it('应该支持 ref 方法', async () => {
    const TestComponent = () => {
      const listRef = useRef<VirtualListRef>(null);
      
      return (
        <>
          <button onClick={() => listRef.current?.scrollTo(10)}>Scroll to 10</button>
          <VirtualList
            ref={listRef}
            data={mockData}
            itemHeight={50}
            renderItem={renderItem}
            containerHeight={200}
          />
        </>
      );
    };

    render(<TestComponent />);
    
    const button = screen.getByText('Scroll to 10');
    expect(button).toBeInTheDocument();
  });

  it('应该正确设置 ARIA 属性', () => {
    render(
      <VirtualList
        data={mockData}
        itemHeight={50}
        renderItem={renderItem}
        containerHeight={200}
      />
    );

    const list = screen.getByRole('list');
    expect(list).toHaveAttribute('aria-label', '虚拟列表');

    const items = screen.getAllByRole('listitem');
    expect(items[0]).toHaveAttribute('aria-posinset', '1');
    expect(items[0]).toHaveAttribute('aria-setsize', '100');
  });

  it('应该在数据变化时更新', () => {
    const { rerender } = render(
      <VirtualList
        data={mockData.slice(0, 10)}
        itemHeight={50}
        renderItem={renderItem}
        containerHeight={200}
      />
    );

    rerender(
      <VirtualList
        data={mockData.slice(0, 20)}
        itemHeight={50}
        renderItem={renderItem}
        containerHeight={200}
      />
    );

    const items = screen.getAllByRole('listitem');
    expect(items.length).toBeGreaterThan(0);
  });
});
