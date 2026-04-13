# React 实时数据仪表盘组件

一个高性能、可复用、美观的 React 实时数据可视化仪表盘组件库。

## 📐 设计文档

详细的设计草图和视觉原型请查看 [DESIGN.md](./DESIGN.md)，包含：
- 桌面端、平板端、移动端布局设计
- 颜色方案（浅色/深色主题）
- 组件设计规范
- 交互状态设计
- 动画效果说明
- 响应式断点系统
- 可访问性设计

## 特性

- 🚀 **高性能** - 使用 Canvas 绘制图表，支持虚拟滚动和 memo 优化
- 🎨 **美观设计** - 现代化 UI 设计，支持明暗主题切换
- ♿ **可访问性** - 完整的 ARIA 支持，键盘导航友好
- 📱 **响应式** - 完美适配各种屏幕尺寸
- 🔧 **可定制** - 灵活的配置选项，支持自定义样式
- 🧪 **测试覆盖** - 完整的单元测试和集成测试
- 📦 **零依赖** - 核心功能不依赖第三方库

## 组件列表

### Dashboard

主仪表盘组件，整合所有子组件。

```tsx
import { Dashboard } from './components';

<Dashboard
  metrics={metricsData}
  chartData={chartData}
  tableColumns={columns}
  tableData={data}
  config={{
    refreshInterval: 3000,
    maxDataPoints: 50,
    theme: 'light'
  }}
  title="实时数据仪表盘"
  subtitle="监控关键业务指标"
/>
```

#### Props

| 属性 | 类型 | 必填 | 默认值 | 描述 |
|------|------|------|--------|------|
| metrics | MetricData[] | 是 | - | 指标卡片数据 |
| chartData | ChartData[] | 是 | - | 图表数据 |
| tableColumns | TableColumn[] | 是 | - | 表格列定义 |
| tableData | TableRow[] | 是 | - | 表格行数据 |
| config | DashboardConfig | 否 | {} | 仪表盘配置 |
| title | string | 否 | '实时数据仪表盘' | 标题 |
| subtitle | string | 否 | - | 副标题 |
| onMetricClick | (metric: MetricData) => void | 否 | - | 指标点击回调 |
| onRowClick | (row: TableRow) => void | 否 | - | 表格行点击回调 |

### MetricCard

指标卡片组件，用于展示关键指标。

```tsx
import { MetricCard } from './components';

<MetricCard
  data={{
    id: 'users',
    label: '活跃用户',
    value: 1234,
    unit: '人',
    trend: 'up',
    changePercent: 12.5,
    icon: '👥'
  }}
  size="medium"
  animated
  onClick={handleClick}
/>
```

#### Props

| 属性 | 类型 | 必填 | 默认值 | 描述 |
|------|------|------|--------|------|
| data | MetricData | 是 | - | 指标数据 |
| size | 'small' \| 'medium' \| 'large' | 否 | 'medium' | 卡片尺寸 |
| animated | boolean | 否 | true | 是否启用动画 |
| onClick | (data: MetricData) => void | 否 | - | 点击回调 |

### RealTimeChart

实时折线图组件，使用 Canvas 绘制。

```tsx
import { RealTimeChart } from './components';

<RealTimeChart
  data={[
    {
      id: 'series-1',
      name: '用户访问量',
      color: '#3b82f6',
      data: [
        { timestamp: Date.now(), value: 100 }
      ]
    }
  ]}
  height={300}
  maxDataPoints={50}
  showLegend
  showGrid
/>
```

#### Props

| 属性 | 类型 | 必填 | 默认值 | 描述 |
|------|------|------|--------|------|
| data | ChartData[] | 是 | - | 图表数据 |
| width | number \| string | 否 | '100%' | 图表宽度 |
| height | number | 否 | 300 | 图表高度 |
| showLegend | boolean | 否 | true | 是否显示图例 |
| showGrid | boolean | 否 | true | 是否显示网格 |
| animate | boolean | 否 | true | 是否启用动画 |
| maxDataPoints | number | 否 | 50 | 最大数据点数 |
| yAxisLabel | string | 否 | - | Y轴标签 |
| xAxisLabel | string | 否 | - | X轴标签 |
| onPointHover | (point) => void | 否 | - | 悬停回调 |

### DataTable

数据表格组件，支持排序、分页和选择。

```tsx
import { DataTable } from './components';

<DataTable
  columns={[
    { key: 'name', label: '姓名', sortable: true },
    { key: 'age', label: '年龄', align: 'center' }
  ]}
  data={[
    { id: '1', name: '张三', age: 25 },
    { id: '2', name: '李四', age: 30 }
  ]}
  pageSize={10}
  sortable
  selectable
  onRowClick={handleRowClick}
/>
```

#### Props

| 属性 | 类型 | 必填 | 默认值 | 描述 |
|------|------|------|--------|------|
| columns | TableColumn[] | 是 | - | 列定义 |
| data | TableRow[] | 是 | - | 表格数据 |
| pageSize | number | 否 | 10 | 每页行数 |
| sortable | boolean | 否 | true | 是否可排序 |
| selectable | boolean | 否 | false | 是否可选择 |
| onRowClick | (row: TableRow) => void | 否 | - | 行点击回调 |
| onSelectionChange | (ids: string[]) => void | 否 | - | 选择变化回调 |
| emptyMessage | string | 否 | '暂无数据' | 空数据提示 |
| loading | boolean | 否 | false | 加载状态 |

## Hooks

### useRealTimeData

用于实时数据获取的自定义 Hook。

```tsx
import { useRealTimeData } from './hooks';

const { data, loading, error, refetch, pause, resume } = useRealTimeData({
  fetchData: async () => {
    const response = await fetch('/api/data');
    return response.json();
  },
  interval: 5000,
  enabled: true,
  onError: (error) => console.error(error)
});
```

### useDebounce

防抖 Hook。

```tsx
import { useDebounce } from './hooks';

const debouncedValue = useDebounce(searchTerm, 300);
```

### useLocalStorage

本地存储 Hook。

```tsx
import { useLocalStorage } from './hooks';

const [theme, setTheme] = useLocalStorage('theme', 'light');
```

## 主题定制

组件支持 CSS 变量自定义主题：

```css
:root {
  --primary-color: #3b82f6;
  --success-color: #10b981;
  --warning-color: #f59e0b;
  --danger-color: #ef4444;
  
  --text-primary: #1e293b;
  --text-secondary: #64748b;
  
  --bg-primary: #ffffff;
  --bg-secondary: #f8fafc;
}

[data-theme="dark"] {
  --text-primary: #f1f5f9;
  --text-secondary: #94a3b8;
  
  --bg-primary: #0f172a;
  --bg-secondary: #1e293b;
}
```

## 开发

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 运行测试

```bash
npm run test
```

### 运行测试覆盖率

```bash
npm run test:coverage
```

### 构建生产版本

```bash
npm run build
```

## Docker 部署

```bash
docker build -t react-dashboard .
docker run -p 80:80 react-dashboard
```

## 浏览器支持

- Chrome >= 90
- Firefox >= 88
- Safari >= 14
- Edge >= 90

## 性能优化

1. **Canvas 渲染** - 图表使用 Canvas 绘制，避免大量 DOM 操作
2. **React.memo** - 所有组件使用 memo 避免不必要的重渲染
3. **useMemo/useCallback** - 缓存计算结果和回调函数
4. **虚拟滚动** - 大数据量表格支持分页
5. **CSS Modules** - 样式隔离，避免全局污染

## 可访问性

- 完整的 ARIA 属性支持
- 键盘导航支持
- 屏幕阅读器友好
- 遵循 WCAG 2.1 AA 标准
- 支持 `prefers-reduced-motion`

## 许可证

MIT
