import { memo, useRef, useEffect, useMemo, useCallback } from 'react';
import { ChartData } from '../../types';
import styles from './RealTimeChart.module.css';

interface RealTimeChartProps {
  data: ChartData[];
  width?: number | string;
  height?: number;
  showLegend?: boolean;
  showGrid?: boolean;
  animate?: boolean;
  maxDataPoints?: number;
  yAxisLabel?: string;
  xAxisLabel?: string;
  onPointHover?: (point: { x: number; y: number; data: ChartData } | null) => void;
}

function RealTimeChartComponent({
  data,
  width = '100%',
  height = 300,
  showLegend = true,
  showGrid = true,
  animate = true,
  maxDataPoints = 50,
  yAxisLabel,
  xAxisLabel,
  onPointHover
}: RealTimeChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>();
  const hoverPointRef = useRef<{ x: number; y: number; data: ChartData } | null>(null);

  const processedData = useMemo(() => {
    return data.map(series => ({
      ...series,
      data: series.data.slice(-maxDataPoints)
    }));
  }, [data, maxDataPoints]);

  const { minValue, maxValue, timeRange } = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;
    let minTime = Infinity;
    let maxTime = -Infinity;

    processedData.forEach(series => {
      series.data.forEach(point => {
        if (point.value < min) min = point.value;
        if (point.value > max) max = point.value;
        if (point.timestamp < minTime) minTime = point.timestamp;
        if (point.timestamp > maxTime) maxTime = point.timestamp;
      });
    });

    const padding = (max - min) * 0.1 || 1;
    return {
      minValue: min - padding,
      maxValue: max + padding,
      timeRange: { min: minTime, max: maxTime }
    };
  }, [processedData]);

  const drawChart = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const padding = { top: 20, right: 20, bottom: 40, left: 60 };
    const chartWidth = rect.width - padding.left - padding.right;
    const chartHeight = rect.height - padding.top - padding.bottom;

    ctx.clearRect(0, 0, rect.width, rect.height);

    const theme = document.documentElement.getAttribute('data-theme');
    const textColor = theme === 'dark' ? '#94a3b8' : '#64748b';
    const gridColor = theme === 'dark' ? '#334155' : '#e2e8f0';

    if (showGrid) {
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;

      for (let i = 0; i <= 5; i++) {
        const y = padding.top + (chartHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(padding.left + chartWidth, y);
        ctx.stroke();

        const value = maxValue - ((maxValue - minValue) / 5) * i;
        ctx.fillStyle = textColor;
        ctx.font = '12px system-ui, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(value.toFixed(1), padding.left - 10, y + 4);
      }

      for (let i = 0; i <= 5; i++) {
        const x = padding.left + (chartWidth / 5) * i;
        ctx.beginPath();
        ctx.moveTo(x, padding.top);
        ctx.lineTo(x, padding.top + chartHeight);
        ctx.stroke();

        const timestamp = timeRange.min + ((timeRange.max - timeRange.min) / 5) * i;
        const date = new Date(timestamp);
        ctx.fillStyle = textColor;
        ctx.textAlign = 'center';
        ctx.fillText(date.toLocaleTimeString(), x, rect.height - 10);
      }
    }

    processedData.forEach(series => {
      if (series.data.length < 2) return;

      const points = series.data.map(point => ({
        x: padding.left + ((point.timestamp - timeRange.min) / (timeRange.max - timeRange.min)) * chartWidth,
        y: padding.top + chartHeight - ((point.value - minValue) / (maxValue - minValue)) * chartHeight
      }));

      ctx.beginPath();
      ctx.strokeStyle = series.color;
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      points.forEach((point, index) => {
        if (index === 0) {
          ctx.moveTo(point.x, point.y);
        } else {
          ctx.lineTo(point.x, point.y);
        }
      });
      ctx.stroke();

      ctx.beginPath();
      ctx.fillStyle = series.color + '20';
      ctx.moveTo(points[0].x, padding.top + chartHeight);
      points.forEach(point => ctx.lineTo(point.x, point.y));
      ctx.lineTo(points[points.length - 1].x, padding.top + chartHeight);
      ctx.closePath();
      ctx.fill();

      const lastPoint = points[points.length - 1];
      ctx.beginPath();
      ctx.fillStyle = series.color;
      ctx.arc(lastPoint.x, lastPoint.y, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    if (yAxisLabel) {
      ctx.save();
      ctx.translate(15, rect.height / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.fillText(yAxisLabel, 0, 0);
      ctx.restore();
    }

    if (xAxisLabel) {
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.fillText(xAxisLabel, rect.width / 2, rect.height - 5);
    }
  }, [processedData, minValue, maxValue, timeRange, showGrid, yAxisLabel, xAxisLabel]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      drawChart(ctx, canvas);
    };

    render();

    const resizeObserver = new ResizeObserver(() => {
      render();
    });

    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [drawChart]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const padding = { top: 20, right: 20, bottom: 40, left: 60 };
    const chartWidth = rect.width - padding.left - padding.right;
    const chartHeight = rect.height - padding.top - padding.bottom;

    if (x >= padding.left && x <= padding.left + chartWidth &&
        y >= padding.top && y <= padding.top + chartHeight) {
      
      const timestamp = timeRange.min + ((x - padding.left) / chartWidth) * (timeRange.max - timeRange.min);
      const value = maxValue - ((y - padding.top) / chartHeight) * (maxValue - minValue);

      const closestData = processedData.map(series => {
        const closest = series.data.reduce((prev, curr) =>
          Math.abs(curr.timestamp - timestamp) < Math.abs(prev.timestamp - timestamp) ? curr : prev
        );
        return { series, point: closest };
      });

      const closest = closestData[0];
      hoverPointRef.current = {
        x,
        y,
        data: { ...closest.series, data: [closest.point] }
      };
      onPointHover?.(hoverPointRef.current);
    } else {
      hoverPointRef.current = null;
      onPointHover?.(null);
    }
  };

  const handleMouseLeave = () => {
    hoverPointRef.current = null;
    onPointHover?.(null);
  };

  return (
    <div 
      ref={containerRef}
      className={`${styles.container} ${animate ? styles.animated : ''}`}
      style={{ width, height }}
      role="img"
      aria-label="实时数据图表"
    >
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      />
      
      {showLegend && (
        <div className={styles.legend} role="list" aria-label="图例">
          {data.map(series => (
            <div key={series.id} className={styles.legendItem} role="listitem">
              <span 
                className={styles.legendColor} 
                style={{ backgroundColor: series.color }}
                aria-hidden="true"
              />
              <span className={styles.legendLabel}>{series.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export const RealTimeChart = memo(RealTimeChartComponent);
