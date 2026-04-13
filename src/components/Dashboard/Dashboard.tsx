import { memo, useMemo, useCallback, useState } from 'react';
import { MetricData, ChartData, TableRow, TableColumn, DashboardConfig } from '../../types';
import { MetricCard } from '../MetricCard';
import { RealTimeChart } from '../RealTimeChart';
import { DataTable } from '../DataTable';
import { useTheme } from '../../context/ThemeContext';
import styles from './Dashboard.module.css';

interface DashboardProps {
  metrics: MetricData[];
  chartData: ChartData[];
  tableColumns: TableColumn[];
  tableData: TableRow[];
  config?: DashboardConfig;
  onMetricClick?: (metric: MetricData) => void;
  onRowClick?: (row: TableRow) => void;
  title?: string;
  subtitle?: string;
}

function DashboardComponent({
  metrics,
  chartData,
  tableColumns,
  tableData,
  config = {},
  onMetricClick,
  onRowClick,
  title = '实时数据仪表盘',
  subtitle
}: DashboardProps) {
  const { theme, toggleTheme } = useTheme();
  const [isPaused, setIsPaused] = useState(false);

  const {
    refreshInterval = 5000,
    maxDataPoints = 50
  } = config;

  const metricCards = useMemo(() => {
    return metrics.map(metric => (
      <MetricCard
        key={metric.id}
        data={metric}
        size="medium"
        onClick={onMetricClick}
      />
    ));
  }, [metrics, onMetricClick]);

  const handlePauseToggle = useCallback(() => {
    setIsPaused(prev => !prev);
  }, []);

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <div className={styles.titleContainer}>
          <h1 className={styles.title}>{title}</h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        
        <div className={styles.controls}>
          <button
            className={`${styles.controlButton} ${isPaused ? styles.paused : ''}`}
            onClick={handlePauseToggle}
            aria-label={isPaused ? '恢复数据流' : '暂停数据流'}
            aria-pressed={isPaused}
          >
            {isPaused ? '▶ 恢复' : '⏸ 暂停'}
          </button>
          
          <button
            className={styles.controlButton}
            onClick={toggleTheme}
            aria-label={`切换到${theme === 'light' ? '深色' : '浅色'}模式`}
          >
            {theme === 'light' ? '🌙 深色' : '☀️ 浅色'}
          </button>
        </div>
      </header>

      <section className={styles.metricsSection} aria-label="关键指标">
        <div className={styles.metricsGrid}>
          {metricCards}
        </div>
      </section>

      <section className={styles.chartSection} aria-label="实时图表">
        <h2 className={styles.sectionTitle}>数据趋势</h2>
        <RealTimeChart
          data={chartData}
          height={320}
          maxDataPoints={maxDataPoints}
          showLegend
          showGrid
        />
      </section>

      <section className={styles.tableSection} aria-label="数据表格">
        <h2 className={styles.sectionTitle}>详细数据</h2>
        <DataTable
          columns={tableColumns}
          data={tableData}
          pageSize={8}
          sortable
          selectable
          onRowClick={onRowClick}
        />
      </section>

      <footer className={styles.footer}>
        <p className={styles.footerText}>
          数据每 {refreshInterval / 1000} 秒自动刷新
          {isPaused && ' · 已暂停'}
        </p>
      </footer>
    </div>
  );
}

export const Dashboard = memo(DashboardComponent);
