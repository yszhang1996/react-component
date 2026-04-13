import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from './context/ThemeContext';
import { Dashboard } from './components/Dashboard';
import { useDashboardData } from './hooks/useDashboardData';
import { getTableColumns } from './utils/dataGenerator';
import './styles/globals.css';

function App() {
  const { metrics, chartData, tableData, isLoading, error } = useDashboardData(3000);

  if (error) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: '#ef4444' }}>
        <h2>加载失败</h2>
        <p>{error.message}</p>
      </div>
    );
  }

  return (
    <Dashboard
      metrics={metrics}
      chartData={chartData}
      tableColumns={getTableColumns()}
      tableData={tableData}
      config={{
        refreshInterval: 3000,
        maxDataPoints: 50
      }}
      title="实时数据仪表盘"
      subtitle="实时监控关键业务指标"
      onMetricClick={(metric) => console.log('Metric clicked:', metric)}
      onRowClick={(row) => console.log('Row clicked:', row)}
    />
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="light">
      <App />
    </ThemeProvider>
  </StrictMode>
);
