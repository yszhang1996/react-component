import { MetricData, ChartData, TableRow } from '../types';

function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

export function generateMetrics(): MetricData[] {
  return [
    {
      id: 'users',
      label: '活跃用户',
      value: Math.floor(randomBetween(1000, 5000)),
      unit: '人',
      trend: Math.random() > 0.5 ? 'up' : 'down',
      changePercent: randomBetween(-10, 15),
      icon: '👥'
    },
    {
      id: 'revenue',
      label: '今日收入',
      value: randomBetween(50000, 150000),
      unit: '¥',
      trend: Math.random() > 0.5 ? 'up' : 'down',
      changePercent: randomBetween(-5, 20),
      icon: '💰'
    },
    {
      id: 'orders',
      label: '订单数量',
      value: Math.floor(randomBetween(200, 800)),
      unit: '单',
      trend: Math.random() > 0.5 ? 'up' : 'down',
      changePercent: randomBetween(-8, 12),
      icon: '📦'
    },
    {
      id: 'conversion',
      label: '转化率',
      value: randomBetween(2, 8),
      unit: '%',
      trend: Math.random() > 0.5 ? 'up' : 'down',
      changePercent: randomBetween(-3, 5),
      icon: '📈'
    }
  ];
}

export function generateChartData(existingData: ChartData[]): ChartData[] {
  const now = Date.now();
  
  if (existingData.length === 0) {
    return [
      {
        id: 'series-1',
        name: '用户访问量',
        color: '#3b82f6',
        data: Array.from({ length: 30 }, (_, i) => ({
          timestamp: now - (30 - i) * 2000,
          value: randomBetween(100, 500)
        }))
      },
      {
        id: 'series-2',
        name: '页面浏览量',
        color: '#10b981',
        data: Array.from({ length: 30 }, (_, i) => ({
          timestamp: now - (30 - i) * 2000,
          value: randomBetween(300, 1000)
        }))
      }
    ];
  }

  return existingData.map(series => ({
    ...series,
    data: [
      ...series.data.slice(-49),
      {
        timestamp: now,
        value: series.data[series.data.length - 1].value * randomBetween(0.95, 1.05)
      }
    ]
  }));
}

export function generateTableData(): TableRow[] {
  const statuses = ['已完成', '处理中', '待发货', '已取消'];
  const products = ['iPhone 15 Pro', 'MacBook Air', 'iPad Pro', 'AirPods Pro', 'Apple Watch'];
  const customers = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十'];

  return Array.from({ length: 50 }, (_, i) => ({
    id: `order-${i + 1}`,
    订单号: `ORD-${String(10000 + i).padStart(6, '0')}`,
    客户: customers[Math.floor(Math.random() * customers.length)],
    产品: products[Math.floor(Math.random() * products.length)],
    金额: Math.floor(randomBetween(1000, 20000)),
    状态: statuses[Math.floor(Math.random() * statuses.length)],
    时间: new Date(Date.now() - Math.floor(randomBetween(0, 86400000))).toLocaleString('zh-CN')
  }));
}

export function getTableColumns(): { key: string; label: string; sortable?: boolean; align?: 'left' | 'center' | 'right' }[] {
  return [
    { key: '订单号', label: '订单号', sortable: true },
    { key: '客户', label: '客户', sortable: true },
    { key: '产品', label: '产品', sortable: true },
    { key: '金额', label: '金额', sortable: true, align: 'right' },
    { key: '状态', label: '状态', sortable: true, align: 'center' },
    { key: '时间', label: '时间', sortable: true }
  ];
}
