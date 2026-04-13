# 高性能 React Select 组件

一个功能完整、性能优异的 React 选择器组件，专为现代 Web 应用设计。

## ✨ 核心特性

### 🚀 高性能
- **虚拟滚动**: 即使渲染 **10,000+** 个选项也能保持 60fps
- **惰性渲染**: 只渲染可视区域内的选项
- **优化的重渲染**: 使用 useMemo/useCallback 减少不必要的重渲染

### 🎯 完整功能
- ✅ 单选 / 多选模式
- ✅ 实时搜索过滤
- ✅ 键盘完整导航支持
- ✅ 自定义选项渲染
- ✅ 自定义标签渲染
- ✅ 禁用状态 / 禁用选项
- ✅ 三种尺寸: sm / md / lg
- ✅ 表单错误状态
- ✅ 远程搜索支持
- ✅ 加载状态

### ♿ 无障碍访问
- 完整的 ARIA 属性支持
- 键盘导航: ↓ ↑ Enter Escape Tab
- 语义化的 HTML 结构
- 屏幕阅读器友好

### 🎨 精美设计
- 现代化渐变主题
- 平滑的 CSS 过渡动画
- 响应式布局
- 基于 CSS 变量的主题系统
- 完美的交互反馈

## 📦 安装

```bash
npm install
npm run dev
```

## 🚀 快速开始

```tsx
import { Select } from './components'

const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'angular', label: 'Angular' },
]

function App() {
  const [value, setValue] = useState<string | null>(null)

  return (
    <Select
      options={options}
      value={value}
      onChange={setValue}
      placeholder="选择框架"
      searchable
    />
  )
}
```

## 📚 API 文档

### Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `options` | `SelectOption[]` | 必填 | 选项数组 |
| `value` | `T \| T[] \| null` | - | 选中的值 |
| `onChange` | `(value) => void` | - | 值变化回调 |
| `multiple` | `boolean` | `false` | 是否多选 |
| `searchable` | `boolean` | `false` | 是否可搜索 |
| `virtualized` | `boolean` | `false` | 启用虚拟滚动 |
| `disabled` | `boolean` | `false` | 是否禁用 |
| `clearable` | `boolean` | `true` | 显示清除按钮 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 组件尺寸 |
| `maxHeight` | `number` | `300` | 下拉菜单最大高度 |
| `itemHeight` | `number` | `40` | 单个选项高度(虚拟滚动) |
| `loading` | `boolean` | `false` | 加载状态 |
| `error` | `string` | - | 错误提示 |
| `renderOption` | `(option) => ReactNode` | - | 自定义选项渲染 |
| `renderTag` | `(option, onRemove) => ReactNode` | - | 自定义标签渲染 |
| `onSearch` | `(query) => void` | - | 搜索回调(远程搜索) |
| `onOpen` | `() => void` | - | 打开回调 |
| `onClose` | `() => void` | - | 关闭回调 |

### 类型定义

```tsx
interface SelectOption<T = string> {
  value: T
  label: string
  disabled?: boolean
  group?: string
}
```

### Methods (通过 ref)

```tsx
const selectRef = useRef<SelectRef>(null)

selectRef.current?.focus()    // 聚焦
selectRef.current?.clear()    // 清除选择
```

## ⌨️ 键盘快捷键

| 按键 | 功能 |
|------|------|
| `Enter` / `Space` | 展开/选择 |
| `Escape` | 关闭菜单 |
| `ArrowDown` | 向下导航 / 展开 |
| `ArrowUp` | 向上导航 |
| `Backspace` | (多选)删除最后一个 |

## 🧪 测试

```bash
# 运行测试
npm run test

# 测试覆盖率
npm run test:coverage

# UI 测试界面
npm run test:ui
```

### 测试覆盖
- ✅ 基础渲染测试
- ✅ 下拉菜单交互
- ✅ 单选/多选功能
- ✅ 搜索过滤
- ✅ 键盘导航
- ✅ 无障碍访问
- ✅ 虚拟滚动 Hook

## 🐳 Docker 部署

```bash
docker build -t react-select .
docker run -p 3000:3000 react-select
```

## 🏗️ 项目结构

```
src/
├── components/
│   └── Select/
│       ├── Select.tsx           # 主组件
│       ├── Select.scss          # 样式
│       ├── types.ts             # 类型定义
│       ├── VirtualList.tsx      # 虚拟列表
│       ├── hooks/
│       │   ├── useSelectState.ts
│       │   └── useVirtualScroll.ts
│       └── __tests__/
│           ├── Select.test.tsx
│           └── useVirtualScroll.test.ts
├── styles/
│   └── global.scss              # 全局主题
├── test/
│   └── setup.ts
├── App.tsx                      # 演示页面
└── main.tsx
```

## 🔧 技术栈

- **React 18.3** + TypeScript
- **Vite 5** - 构建工具
- **Vitest** - 测试框架
- **Testing Library** - 组件测试
- **SASS** - 样式预处理器
- **JSX + Hooks** - 组件范式

## 📝 性能优化要点

1. **虚拟滚动**: 使用 `useVirtualScroll` Hook，O(1) 渲染复杂度
2. **状态隔离**: 细粒度的状态管理，减少不必要重渲染
3. **事件防抖**: 滚动监听使用 passive 事件
4. **Memo 优化**: 计算属性使用 useMemo 缓存
5. **事件回调**: 使用 useCallback 保持引用稳定

## 📄 License

MIT
