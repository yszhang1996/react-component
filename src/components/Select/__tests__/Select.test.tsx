import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Select } from '../Select'
import type { SelectOption } from '../types'

const options: SelectOption[] = [
  { value: 'apple', label: '苹果' },
  { value: 'banana', label: '香蕉' },
  { value: 'cherry', label: '樱桃' },
  { value: 'date', label: '红枣', disabled: true },
]

describe('Select 组件', () => {
  describe('基础渲染', () => {
    it('应该正确渲染占位符', () => {
      render(<Select options={options} placeholder="请选择水果" />)
      expect(screen.getByPlaceholderText('请选择水果')).toBeInTheDocument()
    })

    it('禁用状态下应该不可交互', () => {
      render(<Select options={options} disabled />)
      const wrapper = screen.getByRole('combobox').parentElement
      expect(wrapper).toHaveClass('disabled')
    })

    it('应该显示错误信息', () => {
      render(<Select options={options} error="这是一个错误" />)
      expect(screen.getByText('这是一个错误')).toBeInTheDocument()
    })
  })

  describe('下拉菜单交互', () => {
    it('点击时应该展开下拉菜单', async () => {
      render(<Select options={options} />)
      const control = screen.getByRole('combobox')
      await userEvent.click(control)
      await waitFor(() => {
        expect(screen.getByRole('listbox')).toBeInTheDocument()
      })
    })

    it('点击外部应该关闭下拉菜单', async () => {
      render(
        <div>
          <Select options={options} />
          <div data-testid="outside">外部</div>
        </div>
      )
      const control = screen.getByRole('combobox')
      await userEvent.click(control)
      expect(screen.getByRole('listbox')).toBeInTheDocument()
      await userEvent.click(screen.getByTestId('outside'))
      await waitFor(() => {
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
      })
    })
  })

  describe('单选功能', () => {
    it('应该能够选择选项', async () => {
      const onChange = vi.fn()
      render(<Select options={options} onChange={onChange} />)
      const control = screen.getByRole('combobox')
      await userEvent.click(control)
      const option = screen.getByText('苹果')
      await userEvent.click(option)
      expect(onChange).toHaveBeenCalledWith('apple')
    })

    it('不应该能够选择禁用的选项', async () => {
      const onChange = vi.fn()
      render(<Select options={options} onChange={onChange} />)
      const control = screen.getByRole('combobox')
      await userEvent.click(control)
      const disabledOption = screen.getByText('红枣')
      await userEvent.click(disabledOption)
      expect(onChange).not.toHaveBeenCalled()
    })

    it('点击清除按钮应该清空选择', async () => {
      const onChange = vi.fn()
      render(<Select options={options} value="apple" onChange={onChange} clearable />)
      const clearBtn = screen.getByLabelText('清除选择')
      await userEvent.click(clearBtn)
      expect(onChange).toHaveBeenCalledWith(null)
    })
  })

  describe('多选功能', () => {
    it('应该能够多选', async () => {
      const onChange = vi.fn()
      render(<Select options={options} multiple onChange={onChange} />)
      const control = screen.getByRole('combobox')
      await userEvent.click(control)
      await userEvent.click(screen.getByText('苹果'))
      await userEvent.click(screen.getByText('香蕉'))
      expect(onChange).toHaveBeenNthCalledWith(1, ['apple'])
      expect(onChange).toHaveBeenNthCalledWith(2, ['apple', 'banana'])
    })

    it('应该能够移除已选标签', async () => {
      const onChange = vi.fn()
      render(<Select options={options} multiple value={['apple', 'banana']} onChange={onChange} />)
      const removeBtn = screen.getAllByLabelText(/移除/)[0]
      await userEvent.click(removeBtn)
      expect(onChange).toHaveBeenCalledWith(['banana'])
    })
  })

  describe('搜索功能', () => {
    it('应该根据输入过滤选项', async () => {
      render(<Select options={options} searchable />)
      const input = screen.getByRole('combobox').querySelector('input')!
      await userEvent.click(input)
      await userEvent.type(input, '香')
      expect(screen.getByText('香蕉')).toBeInTheDocument()
      expect(screen.queryByText('苹果')).not.toBeInTheDocument()
    })
  })

  describe('键盘导航', () => {
    it('按 Enter 键应该展开菜单', async () => {
      render(<Select options={options} searchable />)
      const input = screen.getByRole('combobox').querySelector('input')!
      input.focus()
      await userEvent.keyboard('{Enter}')
      await waitFor(() => {
        expect(screen.getByRole('listbox')).toBeInTheDocument()
      })
    })

    it('按 Escape 键应该关闭菜单', async () => {
      render(<Select options={options} />)
      const control = screen.getByRole('combobox')
      await userEvent.click(control)
      expect(screen.getByRole('listbox')).toBeInTheDocument()
      await userEvent.keyboard('{Escape}')
      await waitFor(() => {
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
      })
    })

    it('方向键应该导航选项', async () => {
      const onChange = vi.fn()
      render(<Select options={options} onChange={onChange} />)
      const input = screen.getByRole('combobox').querySelector('input')!
      await userEvent.click(input)
      await userEvent.keyboard('{ArrowDown}')
      await userEvent.keyboard('{Enter}')
      expect(onChange).toHaveBeenCalled()
    })
  })

  describe('无障碍访问', () => {
    it('应该具有正确的 ARIA 属性', () => {
      render(<Select options={options} />)
      const combobox = screen.getByRole('combobox')
      expect(combobox).toHaveAttribute('aria-haspopup', 'listbox')
      expect(combobox).toHaveAttribute('aria-expanded', 'false')
    })

    it('展开时 aria-expanded 应该为 true', async () => {
      render(<Select options={options} />)
      const control = screen.getByRole('combobox')
      await userEvent.click(control)
      expect(control).toHaveAttribute('aria-expanded', 'true')
    })
  })
})
