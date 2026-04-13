import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MetricCard } from '../MetricCard';
import { MetricData } from '../../../types';

describe('MetricCard', () => {
  const mockMetric: MetricData = {
    id: 'test-1',
    label: '测试指标',
    value: 1234.56,
    unit: '次',
    trend: 'up',
    changePercent: 12.5,
    icon: '📊'
  };

  it('应该正确渲染指标数据', () => {
    render(<MetricCard data={mockMetric} />);
    
    expect(screen.getByText('测试指标')).toBeInTheDocument();
    expect(screen.getByText('1,234.56')).toBeInTheDocument();
    expect(screen.getByText('次')).toBeInTheDocument();
    expect(screen.getByText('+12.5%')).toBeInTheDocument();
  });

  it('应该显示上升趋势图标', () => {
    render(<MetricCard data={mockMetric} />);
    
    expect(screen.getByText('↑')).toBeInTheDocument();
  });

  it('应该显示下降趋势图标', () => {
    const downMetric = { ...mockMetric, trend: 'down' as const };
    render(<MetricCard data={downMetric} />);
    
    expect(screen.getByText('↓')).toBeInTheDocument();
  });

  it('应该在点击时触发回调', () => {
    const handleClick = vi.fn();
    render(<MetricCard data={mockMetric} onClick={handleClick} />);
    
    const card = screen.getByRole('button');
    fireEvent.click(card);
    
    expect(handleClick).toHaveBeenCalledWith(mockMetric);
  });

  it('应该支持键盘交互', () => {
    const handleClick = vi.fn();
    render(<MetricCard data={mockMetric} onClick={handleClick} />);
    
    const card = screen.getByRole('button');
    fireEvent.keyDown(card, { key: 'Enter' });
    
    expect(handleClick).toHaveBeenCalledWith(mockMetric);
  });

  it('应该应用不同尺寸的样式', () => {
    const { rerender } = render(<MetricCard data={mockMetric} size="small" />);
    expect(screen.getByRole('article').className).toMatch(/small/);

    rerender(<MetricCard data={mockMetric} size="large" />);
    expect(screen.getByRole('article').className).toMatch(/large/);
  });

  it('应该在没有趋势数据时不显示趋势区域', () => {
    const noTrendMetric = { ...mockMetric, trend: undefined, changePercent: undefined };
    render(<MetricCard data={noTrendMetric} />);
    
    expect(screen.queryByText('↑')).not.toBeInTheDocument();
    expect(screen.queryByText('↓')).not.toBeInTheDocument();
  });

  it('应该有正确的可访问性属性', () => {
    render(<MetricCard data={mockMetric} onClick={vi.fn()} />);
    
    const card = screen.getByRole('button');
    expect(card).toHaveAttribute('tabIndex', '0');
    expect(card).toHaveAttribute('aria-label');
  });
});
