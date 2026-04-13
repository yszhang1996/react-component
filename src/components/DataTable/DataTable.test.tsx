import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DataTable } from '../DataTable';
import { TableColumn, TableRow } from '../../../types';

describe('DataTable', () => {
  const columns: TableColumn[] = [
    { key: 'name', label: '姓名', sortable: true },
    { key: 'age', label: '年龄', sortable: true, align: 'center' },
    { key: 'city', label: '城市' }
  ];

  const data: TableRow[] = [
    { id: '1', name: '张三', age: 25, city: '北京' },
    { id: '2', name: '李四', age: 30, city: '上海' },
    { id: '3', name: '王五', age: 28, city: '广州' }
  ];

  it('应该正确渲染表格数据', () => {
    render(<DataTable columns={columns} data={data} />);
    
    expect(screen.getByText('姓名')).toBeInTheDocument();
    expect(screen.getByText('年龄')).toBeInTheDocument();
    expect(screen.getByText('城市')).toBeInTheDocument();
    expect(screen.getByText('张三')).toBeInTheDocument();
    expect(screen.getByText('李四')).toBeInTheDocument();
    expect(screen.getByText('王五')).toBeInTheDocument();
  });

  it('应该支持排序功能', () => {
    render(<DataTable columns={columns} data={data} sortable />);
    
    const ageHeader = screen.getByText('年龄');
    fireEvent.click(ageHeader);
    
    const rows = screen.getAllByRole('row');
    expect(rows[1]).toHaveTextContent('张三');
    expect(rows[2]).toHaveTextContent('王五');
    expect(rows[3]).toHaveTextContent('李四');
  });

  it('应该支持行选择功能', () => {
    const handleSelectionChange = vi.fn();
    render(
      <DataTable 
        columns={columns} 
        data={data} 
        selectable 
        onSelectionChange={handleSelectionChange} 
      />
    );
    
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[1]);
    
    expect(handleSelectionChange).toHaveBeenCalledWith(['1']);
  });

  it('应该支持全选功能', () => {
    const handleSelectionChange = vi.fn();
    render(
      <DataTable 
        columns={columns} 
        data={data} 
        selectable 
        onSelectionChange={handleSelectionChange} 
      />
    );
    
    const selectAllCheckbox = screen.getByLabelText('全选');
    fireEvent.click(selectAllCheckbox);
    
    expect(handleSelectionChange).toHaveBeenCalledWith(['1', '2', '3']);
  });

  it('应该在点击行时触发回调', () => {
    const handleRowClick = vi.fn();
    render(<DataTable columns={columns} data={data} onRowClick={handleRowClick} />);
    
    const row = screen.getByText('张三').closest('tr');
    if (row) {
      fireEvent.click(row);
    }
    
    expect(handleRowClick).toHaveBeenCalledWith(data[0]);
  });

  it('应该显示空数据消息', () => {
    render(<DataTable columns={columns} data={[]} emptyMessage="没有数据" />);
    
    expect(screen.getByText('没有数据')).toBeInTheDocument();
  });

  it('应该显示加载状态', () => {
    render(<DataTable columns={columns} data={data} loading />);
    
    expect(screen.getByText('加载中...')).toBeInTheDocument();
  });

  it('应该支持分页功能', () => {
    const manyData = Array.from({ length: 25 }, (_, i) => ({
      id: String(i + 1),
      name: `用户${i + 1}`,
      age: 20 + i,
      city: '城市'
    }));

    render(<DataTable columns={columns} data={manyData} pageSize={10} />);
    
    expect(screen.getByLabelText('第 1 页')).toBeInTheDocument();
    expect(screen.getByLabelText('第 2 页')).toBeInTheDocument();
    expect(screen.getByLabelText('第 3 页')).toBeInTheDocument();
  });

  it('应该有正确的可访问性属性', () => {
    render(<DataTable columns={columns} data={data} sortable />);
    
    const nameHeader = screen.getByText('姓名').closest('th');
    expect(nameHeader).toHaveAttribute('aria-sort', 'none');
    
    fireEvent.click(screen.getByText('姓名'));
    expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');
  });
});
