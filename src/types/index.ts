export interface MetricData {
  id: string;
  label: string;
  value: number;
  unit?: string;
  trend?: 'up' | 'down' | 'neutral';
  changePercent?: number;
  icon?: string;
}

export interface ChartDataPoint {
  timestamp: number;
  value: number;
  label?: string;
}

export interface ChartData {
  id: string;
  name: string;
  color: string;
  data: ChartDataPoint[];
}

export interface TableRow {
  id: string;
  [key: string]: string | number | boolean;
}

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  width?: string;
}

export interface DashboardConfig {
  refreshInterval?: number;
  maxDataPoints?: number;
  theme?: 'light' | 'dark';
}

export type ThemeMode = 'light' | 'dark';
