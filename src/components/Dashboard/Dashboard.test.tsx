import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider } from '../../context/ThemeContext';
import { Dashboard } from '../Dashboard';
import { MetricData, ChartData, TableRow, TableColumn } from '../../../types';

const mockMetrics: MetricData[] = [
  {
    id: 'users',
    label: '活跃用户',
    value: 1234,
    unit: '人',
    trend: 'up',
    changePercent: 10.5,
    icon: '👥'
  }
];

const mockChartData: ChartData[] = [
  {
    id: 'series-1',
    name: '测试系列',
    color: '#3b82f6',
    data: [
      { timestamp: Date.now() - 2000, value: 100 },
      { timestamp: Date.now(), value: 120 }
    ]
  }
];

const mockColumns: TableColumn[] = [
  { key: 'name', label: '名称' },
  { key: 'value', label: '值' }
];

const mockTableData: TableRow[] = [
  { id: '1', name: '测试1', value: 100 },
  { id: '2', name: '测试2', value: 200 }
];

const renderDashboard = (props = {}) => {
  return render(
    <ThemeProvider>
      <Dashboard
        metrics={mockMetrics}
        chartData={mockChartData}
        tableColumns={mockColumns}
        tableData={mockTableData}
        {...props}
      />
    </ThemeProvider>
  );
};

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('应该正确渲染仪表盘标题', () => {
    renderDashboard({ title: '测试仪表盘' });
    
    expect(screen.getByText('测试仪表盘')).toBeInTheDocument();
  });

  it('应该渲染所有指标卡片', () => {
    renderDashboard();
    
    expect(screen.getByText('活跃用户')).toBeInTheDocument();
    expect(screen.getByText('1,234')).toBeInTheDocument();
  });

  it('应该渲染数据表格', () => {
    renderDashboard();
    
    expect(screen.getByText('名称')).toBeInTheDocument();
    expect(screen.getByText('值')).toBeInTheDocument();
    expect(screen.getByText('测试1')).toBeInTheDocument();
  });

  it('应该支持主题切换', async () => {
    renderDashboard();
    
    const themeButton = screen.getByLabelText(/切换到深色模式/i);
    fireEvent.click(themeButton);
    
    await waitFor(() => {
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    });
  });

  it('应该在指标点击时触发回调', () => {
    const handleMetricClick = vi.fn();
    renderDashboard({ onMetricClick: handleMetricClick });
    
    const metricCard = screen.getByText('活跃用户').closest('div');
    if (metricCard) {
      fireEvent.click(metricCard);
    }
    
    expect(handleMetricClick).toHaveBeenCalled();
  });

  it('应该在行点击时触发回调', () => {
    const handleRowClick = vi.fn();
    renderDashboard({ onRowClick: handleRowClick });
    
    const row = screen.getByText('测试1').closest('tr');
    if (row) {
      fireEvent.click(row);
    }
    
    expect(handleRowClick).toHaveBeenCalled();
  });

  it('应该显示刷新间隔信息', () => {
    renderDashboard({ config: { refreshInterval: 3000 } });
    
    expect(screen.getByText(/每 3 秒自动刷新/)).toBeInTheDocument();
  });

  it('应该有正确的可访问性结构', () => {
    renderDashboard();
    
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByLabelText('关键指标')).toBeInTheDocument();
    expect(screen.getByLabelText('实时图表')).toBeInTheDocument();
    const tables = screen.getAllByLabelText('数据表格');
    expect(tables.length).toBeGreaterThan(0);
  });
});
