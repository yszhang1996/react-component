# Virtual List

高性能 React 虚拟滚动列表组件 - 仅渲染可视区域内容，轻松处理大量数据渲染。

[VirtualList.tsx](file:///c:/Users/EDY/Documents/work/projects/react-component/src/components/VirtualList/VirtualList.tsx) | [VirtualList.css](file:///c:/Users/EDY/Documents/work/projects/react-component/src/components/VirtualList/VirtualList.css)

## ✨ 特性

- ⚡ **高性能虚拟滚动** - 只渲染可视区域内的项目，大幅减少 DOM 节点
- 🎯 **TypeScript 完整支持** - 完整的类型定义
- ♿ **无障碍访问** - 完整的 ARIA 属性支持
- 📱 **响应式设计** - 适配各种屏幕尺寸
- 🔄 **无限滚动** - 支持滚动到底部加载更多数据
- 🎨 **高度可定制** - 支持自定义渲染、样式和加载状态

## 📦 安装

```bash
npm install
```

## 🚀 快速开始

```tsx
import { VirtualList } from './components';

const data = Array.from({ length: 10000 }, (_, i) => ({
  id: i,
  name: `Item ${i}`,
}));

function App() {
  return (
    <VirtualList
      data={data}
      itemHeight={60}
      renderItem={(item) => <div>{item.name}</div>}
      containerHeight={400}
    />
  );
}
```

## 📖 API

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `data` | `T[]` | Required | 数据数组 |
| `itemHeight` | `number` | Required | 每个项目的高度(px) |
| `renderItem` | `(item: T, index: number) => ReactNode` | Required | 渲染每个项目的函数 |
| `containerHeight` | `number \| string` | `400` | 容器高度 |
| `overscan` | `number` | `3` | 预渲染区域的项目数 |
| `onScroll` | `(scrollTop: number) => void` | - | 滚动回调 |
| `onReachEnd` | `() => void` | - | 滚动到底部回调 |
| `loading` | `boolean` | `false` | 是否显示加载状态 |
| `loadingComponent` | `ReactNode` | - | 自定义加载组件 |
| `emptyComponent` | `ReactNode` | - | 自定义空状态组件 |
| `className` | `string` | - | 容器类名 |
| `itemClassName` | `string` | - | 项目类名 |
| `style` | `CSSProperties` | - | 容器样式 |

### Ref Methods

```tsx
const listRef = useRef<VirtualListRef>(null);

// 滚动到指定索引
listRef.current?.scrollTo(10);

// 滚动到顶部
listRef.current?.scrollToTop();

// 滚动到底部
listRef.current?.scrollToBottom();

// 获取当前滚动位置
const scrollTop = listRef.current?.getScrollTop();
```

## 🎯 示例

### 基础用法

```tsx
<VirtualList
  data={items}
  itemHeight={50}
  renderItem={(item) => <div>{item.name}</div>}
  containerHeight={400}
/>
```

### 无限滚动

```tsx
const [data, setData] = useState(initialData);
const [loading, setLoading] = useState(false);

const handleReachEnd = () => {
  if (loading) return;
  setLoading(true);
  fetchMoreData().then(newData => {
    setData(prev => [...prev, ...newData]);
    setLoading(false);
  });
};

<VirtualList
  data={data}
  itemHeight={60}
  renderItem={renderItem}
  containerHeight={500}
  onReachEnd={handleReachEnd}
  loading={loading}
/>
```

### 使用 Ref 控制滚动

```tsx
const listRef = useRef<VirtualListRef>(null);

<>
  <button onClick={() => listRef.current?.scrollToTop()}>
    回到顶部
  </button>
  <VirtualList
    ref={listRef}
    data={data}
    itemHeight={50}
    renderItem={renderItem}
    containerHeight={400}
  />
</>
```

### 自定义空状态和加载状态

```tsx
<VirtualList
  data={data}
  itemHeight={50}
  renderItem={renderItem}
  containerHeight={400}
  emptyComponent={<div className="empty">没有数据</div>}
  loadingComponent={<div className="loading">加载中...</div>}
/>
```

## ♿ 无障碍

组件遵循 WCAG 2.1 无障碍指南：

- 使用 `role="list"` 和 `role="listitem"` 标识列表结构
- 支持键盘导航
- 支持屏幕阅读器的 `aria-posinset` 和 `aria-setsize` 属性

## 🧪 测试

```bash
# 运行测试
npm run test

# 运行测试并生成覆盖率报告
npm run test:coverage
```

## 🏗️ 项目结构

```
src/
├── components/
│   ├── VirtualList/
│   │   ├── VirtualList.tsx    # 组件实现
│   │   ├── VirtualList.css    # 样式
│   │   ├── VirtualList.test.tsx # 单元测试
│   │   └── index.ts           # 导出
│   └── index.ts               # 组件导出
├── App.tsx                    # 示例应用
├── App.css
├── main.tsx
└── index.css
```

## 📄 许可证

MIT
