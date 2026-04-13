import { useState, useEffect, useCallback } from 'react';
import { MetricData, ChartData, TableRow } from '../types';
import { generateMetrics, generateChartData, generateTableData } from '../utils/dataGenerator';

interface UseDashboardDataReturn {
  metrics: MetricData[];
  chartData: ChartData[];
  tableData: TableRow[];
  isLoading: boolean;
  error: Error | null;
  refresh: () => void;
}

export function useDashboardData(
  refreshInterval: number = 5000,
  enabled: boolean = true
): UseDashboardDataReturn {
  const [metrics, setMetrics] = useState<MetricData[]>([]);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [tableData, setTableData] = useState<TableRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(() => {
    try {
      setMetrics(generateMetrics());
      setChartData(prev => generateChartData(prev));
      
      if (tableData.length === 0) {
        setTableData(generateTableData());
      }
      
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch data'));
    } finally {
      setIsLoading(false);
    }
  }, [tableData.length]);

  useEffect(() => {
    if (!enabled) return;

    fetchData();

    const intervalId = setInterval(fetchData, refreshInterval);

    return () => clearInterval(intervalId);
  }, [enabled, refreshInterval, fetchData]);

  return {
    metrics,
    chartData,
    tableData,
    isLoading,
    error,
    refresh: fetchData
  };
}
