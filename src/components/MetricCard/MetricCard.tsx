import { memo, useMemo } from 'react';
import { MetricData } from '../../types';
import styles from './MetricCard.module.css';

interface MetricCardProps {
  data: MetricData;
  size?: 'small' | 'medium' | 'large';
  animated?: boolean;
  onClick?: (data: MetricData) => void;
}

function MetricCardComponent({ 
  data, 
  size = 'medium', 
  animated = true,
  onClick 
}: MetricCardProps) {
  const {
    label,
    value,
    unit,
    trend,
    changePercent,
    icon
  } = data;

  const formattedValue = useMemo(() => {
    if (typeof value === 'number') {
      return value.toLocaleString(undefined, {
        maximumFractionDigits: 2
      });
    }
    return value;
  }, [value]);

  const trendIcon = useMemo(() => {
    if (!trend) return null;
    switch (trend) {
      case 'up':
        return '↑';
      case 'down':
        return '↓';
      default:
        return '→';
    }
  }, [trend]);

  const trendClass = useMemo(() => {
    if (!trend) return '';
    return trend === 'up' ? styles.trendUp : trend === 'down' ? styles.trendDown : styles.trendNeutral;
  }, [trend]);

  const handleClick = () => {
    onClick?.(data);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick?.(data);
    }
  };

  return (
    <div
      className={`${styles.card} ${styles[size]} ${animated ? styles.animated : ''}`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role={onClick ? 'button' : 'article'}
      tabIndex={onClick ? 0 : undefined}
      aria-label={`${label}: ${formattedValue}${unit ? ` ${unit}` : ''}${changePercent ? `, ${changePercent > 0 ? 'increased' : 'decreased'} by ${Math.abs(changePercent)}%` : ''}`}
    >
      <div className={styles.header}>
        {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
        <h3 className={styles.label}>{label}</h3>
      </div>
      
      <div className={styles.valueContainer}>
        <span className={styles.value}>{formattedValue}</span>
        {unit && <span className={styles.unit}>{unit}</span>}
      </div>

      {(trend || changePercent !== undefined) && (
        <div className={`${styles.trendContainer} ${trendClass}`}>
          {trendIcon && <span className={styles.trendIcon} aria-hidden="true">{trendIcon}</span>}
          {changePercent !== undefined && (
            <span className={styles.changePercent}>
              {changePercent > 0 ? '+' : ''}{changePercent.toFixed(1)}%
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export const MetricCard = memo(MetricCardComponent);
