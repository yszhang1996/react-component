import { useState, useMemo } from 'react'
import { Select } from './components'
import type { SelectOption } from './components'
import './App.scss'

function App() {
  const [singleValue, setSingleValue] = useState<string | null>(null)
  const [multiValue, setMultiValue] = useState<string[]>([])
  const [searchValue, setSearchValue] = useState<string | null>(null)

  const basicOptions: SelectOption[] = [
    { value: 'react', label: 'React' },
    { value: 'vue', label: 'Vue' },
    { value: 'angular', label: 'Angular' },
    { value: 'svelte', label: 'Svelte' },
    { value: 'solid', label: 'Solid.js' },
    { value: 'preact', label: 'Preact' },
  ]

  const disabledOptions: SelectOption[] = [
    { value: 'apple', label: '苹果' },
    { value: 'banana', label: '香蕉' },
    { value: 'cherry', label: '樱桃', disabled: true },
    { value: 'date', label: '红枣' },
    { value: 'elderberry', label: '接骨木果', disabled: true },
    { value: 'fig', label: '无花果' },
  ]

  const virtualizedOptions = useMemo(() => {
    return Array.from({ length: 10000 }, (_, i) => ({
      value: `item-${i}`,
      label: `选项 ${i + 1}`,
    }))
  }, [])

  return (
    <div className="app">
      <header className="app-header">
        <h1>高性能 React Select 组件</h1>
        <p>支持搜索、多选、虚拟滚动、键盘导航和无障碍访问</p>
      </header>

      <main className="app-content">
        <section className="demo-section">
          <h2>📌 基础单选</h2>
          <p>最简单的使用方式，支持键盘导航</p>
          <div className="demo-item">
            <Select
              options={basicOptions}
              value={singleValue}
              onChange={(val) => setSingleValue(val as string | null)}
              placeholder="选择一个框架"
            />
            <div className="demo-value">当前值: {singleValue || '未选择'}</div>
          </div>
        </section>

        <section className="demo-section">
          <h2>📌 多选模式</h2>
          <p>支持选择多个值，按 Backspace 删除最后一个</p>
          <div className="demo-item">
            <Select
              options={basicOptions}
              value={multiValue}
              onChange={(val) => setMultiValue(val as string[])}
              placeholder="选择多个框架"
              multiple
            />
            <div className="demo-value">当前值: {multiValue.length ? multiValue.join(', ') : '未选择'}</div>
          </div>
        </section>

        <section className="demo-section">
          <h2>📌 可搜索</h2>
          <p>输入关键词实时过滤选项</p>
          <div className="demo-item">
            <Select
              options={basicOptions}
              value={searchValue}
              onChange={(val) => setSearchValue(val as string | null)}
              placeholder="搜索并选择"
              searchable
            />
          </div>
        </section>

        <section className="demo-section">
          <h2>📌 不同尺寸</h2>
          <p>支持 sm、md、lg 三种尺寸</p>
          <div className="demo-row">
            <div className="demo-item">
              <label>Small</label>
              <Select options={basicOptions} placeholder="Small" size="sm" />
            </div>
            <div className="demo-item">
              <label>Medium</label>
              <Select options={basicOptions} placeholder="Medium" size="md" />
            </div>
            <div className="demo-item">
              <label>Large</label>
              <Select options={basicOptions} placeholder="Large" size="lg" />
            </div>
          </div>
        </section>

        <section className="demo-section">
          <h2>📌 禁用选项和状态</h2>
          <p>支持禁用单个选项或整个组件</p>
          <div className="demo-row">
            <div className="demo-item">
              <label>带禁用选项</label>
              <Select options={disabledOptions} placeholder="选择水果" />
            </div>
            <div className="demo-item">
              <label>完全禁用</label>
              <Select options={basicOptions} placeholder="已禁用" disabled />
            </div>
          </div>
        </section>

        <section className="demo-section">
          <h2>📌 错误状态</h2>
          <p>表单验证错误提示</p>
          <div className="demo-item">
            <Select options={basicOptions} placeholder="请选择" error="此项为必填项" />
          </div>
        </section>

        <section className="demo-section">
          <h2>📌 虚拟滚动 (10000+ 选项)</h2>
          <p>即使 10000 个选项也能保持 60fps 流畅滚动</p>
          <div className="demo-item">
            <Select
              options={virtualizedOptions}
              placeholder="从 10000 个选项中选择"
              virtualized
              searchable
            />
          </div>
        </section>

        <section className="demo-section">
          <h2>📋 Props 文档</h2>
          <div className="docs-table">
            <table>
              <thead>
                <tr>
                  <th>属性</th>
                  <th>类型</th>
                  <th>默认值</th>
                  <th>说明</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>options</code></td>
                  <td>SelectOption[]</td>
                  <td>必填</td>
                  <td>选项数组</td>
                </tr>
                <tr>
                  <td><code>value</code></td>
                  <td>T | T[] | null</td>
                  <td>-</td>
                  <td>选中的值</td>
                </tr>
                <tr>
                  <td><code>onChange</code></td>
                  <td>Function</td>
                  <td>-</td>
                  <td>值变化回调</td>
                </tr>
                <tr>
                  <td><code>multiple</code></td>
                  <td>boolean</td>
                  <td>false</td>
                  <td>是否多选</td>
                </tr>
                <tr>
                  <td><code>searchable</code></td>
                  <td>boolean</td>
                  <td>false</td>
                  <td>是否可搜索</td>
                </tr>
                <tr>
                  <td><code>virtualized</code></td>
                  <td>boolean</td>
                  <td>false</td>
                  <td>启用虚拟滚动</td>
                </tr>
                <tr>
                  <td><code>disabled</code></td>
                  <td>boolean</td>
                  <td>false</td>
                  <td>是否禁用</td>
                </tr>
                <tr>
                  <td><code>size</code></td>
                  <td>'sm' | 'md' | 'lg'</td>
                  <td>'md'</td>
                  <td>组件尺寸</td>
                </tr>
                <tr>
                  <td><code>clearable</code></td>
                  <td>boolean</td>
                  <td>true</td>
                  <td>显示清除按钮</td>
                </tr>
                <tr>
                  <td><code>error</code></td>
                  <td>string</td>
                  <td>-</td>
                  <td>错误提示信息</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
