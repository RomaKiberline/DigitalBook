import { memo, useEffect, useMemo, useState } from 'react';

export const BarChart = memo(({ data, title }) => {
  const [animated, setAnimated] = useState(false);
  
  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const maxValue = Math.max(...data.map(d => d.value));

  return (
    <div className="chart-container">
      <h4 className="chart-title">{title}</h4>
      <div className="bar-chart">
        {data.map((item, index) => (
          <div key={item.label} className="bar-item" style={{ animationDelay: `${index * 0.1}s` }}>
            <div className="bar-label">{item.label}</div>
            <div className="bar-wrapper">
              <div 
                className="bar-fill"
                style={{ 
                  width: animated ? `${(item.value / maxValue) * 100}%` : '0%',
                  background: item.color || `hsl(${index * 40 + 120}, 70%, 45%)`
                }}
              >
                <span className="bar-value">{item.value}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});

export const PieChart = memo(({ data, title }) => {
  const [animated, setAnimated] = useState(false);
  const [hoveredSlice, setHoveredSlice] = useState(null);
  
  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const total = data.reduce((sum, item) => sum + item.value, 0);
  let currentAngle = 0;

  return (
    <div className="chart-container">
      <h4 className="chart-title">{title}</h4>
      <div className="pie-chart-wrapper">
        <svg viewBox="0 0 100 100" className="pie-chart">
          {data.map((item, index) => {
            const percentage = item.value / total;
            const angle = percentage * 360;
            const startAngle = currentAngle;
            currentAngle += angle;
            
            const x1 = 50 + 40 * Math.cos((startAngle * Math.PI) / 180);
            const y1 = 50 + 40 * Math.sin((startAngle * Math.PI) / 180);
            const x2 = 50 + 40 * Math.cos(((startAngle + angle) * Math.PI) / 180);
            const y2 = 50 + 40 * Math.sin(((startAngle + angle) * Math.PI) / 180);
            
            const largeArc = angle > 180 ? 1 : 0;
            const pathData = `M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`;
            
            return (
              <path
                key={item.label}
                d={pathData}
                fill={item.color || `hsl(${index * 40 + 120}, 70%, 45%)`}
                className={animated ? 'pie-slice animated' : 'pie-slice'}
                style={{ 
                  animationDelay: `${index * 0.15}s`,
                  transform: hoveredSlice === index ? 'scale(1.05)' : 'scale(1)',
                  transformOrigin: '50px 50px',
                  transition: 'transform 0.2s ease',
                  cursor: 'pointer'
                }}
                onMouseEnter={() => setHoveredSlice(index)}
                onMouseLeave={() => setHoveredSlice(null)}
              >
                <title>{item.label}: {item.value} ({(percentage * 100).toFixed(1)}%)</title>
              </path>
            );
          })}
        </svg>
        <div className="pie-legend">
          {data.map((item, index) => {
            const percentage = (item.value / total * 100).toFixed(1);
            return (
              <div 
                key={item.label} 
                className="legend-item"
                style={{
                  background: hoveredSlice === index ? 'rgba(22, 163, 74, 0.1)' : 'transparent',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  transition: 'background 0.2s ease'
                }}
                onMouseEnter={() => setHoveredSlice(index)}
                onMouseLeave={() => setHoveredSlice(null)}
              >
                <span 
                  className="legend-color" 
                  style={{ background: item.color || `hsl(${index * 40 + 120}, 70%, 45%)` }}
                />
                <span className="legend-label">{item.label}</span>
                <span className="legend-value">{hoveredSlice === index ? `${item.value} (${percentage}%)` : item.value}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});

export const ProgressRing = memo(({ value, max, label, color }) => {
  const [animated, setAnimated] = useState(false);
  const percentage = Math.min((value / max) * 100, 100);
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="progress-ring-container">
      <div className="progress-ring-wrapper">
        <svg viewBox="0 0 100 100" className="progress-ring">
          <circle
            className="progress-ring-bg"
            cx="50"
            cy="50"
            r="40"
          />
          <circle
            className="progress-ring-fill"
            cx="50"
            cy="50"
            r="40"
            stroke={color || '#667eea'}
            strokeDasharray={circumference}
            strokeDashoffset={animated ? strokeDashoffset : circumference}
          />
        </svg>
        <div className="progress-ring-text">
          <span className="progress-value">{Math.round(percentage)}%</span>
        </div>
      </div>
      <p className="progress-label">{label}</p>
    </div>
  );
});

export const AnimatedCounter = memo(({ value, label, icon, color }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    const duration = 1500;
    const increment = end / (duration / 16);
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setDisplayValue(end);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <div className="counter-card" style={{ borderLeftColor: color }}>
      <div className="counter-icon" style={{ color }}>{icon}</div>
      <div className="counter-content">
        <span className="counter-value">{displayValue}</span>
        <span className="counter-label">{label}</span>
      </div>
    </div>
  );
});

export const TimelineChart = memo(({ data, title }) => {
  const normalized = useMemo(() => {
    const items = Array.isArray(data) ? data : [];

    const monthMap = new Map();
    for (const item of items) {
      const monthValue = String(item?.month ?? '');
      const parts = monthValue.split('-');
      const year = parts[0];
      const monthStr = parts[1];
      const monthNum = Number.parseInt(monthStr, 10);
      if (!year || !Number.isFinite(monthNum) || monthNum < 1 || monthNum > 12) continue;

      const key = `${year}-${String(monthNum).padStart(2, '0')}`;
      const count = Number(item?.count ?? item?.value ?? 0) || 0;
      monthMap.set(key, (monthMap.get(key) || 0) + count);
    }

    const years = Array.from(
      new Set(Array.from(monthMap.keys()).map((k) => k.split('-')[0]).filter(Boolean))
    )
      .map((y) => Number.parseInt(y, 10))
      .filter(Number.isFinite)
      .sort((a, b) => a - b);

    const maxCount = Math.max(0, ...Array.from(monthMap.values()).map((v) => Number(v) || 0));

    return { monthMap, years, maxCount };
  }, [data]);

  const monthLabels = useMemo(() => (
    Array.from({ length: 12 }, (_, idx) => String(idx + 1).padStart(2, '0'))
  ), []);

  const yearTotals = useMemo(() => {
    const totals = new Map();
    for (const year of normalized.years) {
      let sum = 0;
      for (const m of monthLabels) {
        sum += normalized.monthMap.get(`${year}-${m}`) || 0;
      }
      totals.set(year, sum);
    }
    return totals;
  }, [monthLabels, normalized.monthMap, normalized.years]);

  const heatLegend = useMemo(() => {
    const max = normalized.maxCount || 0;
    if (!max) {
      return [
        { level: 0, label: '0' },
        { level: 1, label: '0' },
        { level: 2, label: '0' },
        { level: 3, label: '0' },
        { level: 4, label: '0' }
      ];
    }

    const t1 = Math.max(1, Math.ceil(max * 0.25));
    const t2 = Math.max(t1 + 1, Math.ceil(max * 0.5));
    const t3 = Math.max(t2 + 1, Math.ceil(max * 0.75));

    return [
      { level: 0, label: '0' },
      { level: 1, label: `1–${t1}` },
      { level: 2, label: `${t1 + 1}–${t2}` },
      { level: 3, label: `${t2 + 1}–${t3}` },
      { level: 4, label: `${t3 + 1}–${max}` }
    ];
  }, [normalized.maxCount]);

  const getHeatLevel = (count) => {
    if (!normalized.maxCount || count <= 0) return 0;
    const ratio = count / normalized.maxCount;
    if (ratio <= 0.25) return 1;
    if (ratio <= 0.5) return 2;
    if (ratio <= 0.75) return 3;
    return 4;
  };

  return (
    <div className="chart-container">
      <h4 className="chart-title">{title}</h4>
      <div className="timeline-chart">
        {normalized.years.length === 0 ? (
          <div className="empty-message">
            <p>Немає даних</p>
          </div>
        ) : normalized.maxCount === 0 ? (
          <div className="empty-message">
            <div className="empty-icon">🟩</div>
            <p>Поки що активність відсутня. Додайте перші записи, щоб побачити динаміку.</p>
          </div>
        ) : (
          <div className="timeline-heatmap">
            <div className="timeline-heatmap-header">
              <div className="timeline-heatmap-corner" />
              {monthLabels.map((m) => (
                <div key={m} className="timeline-heatmap-month">{m}</div>
              ))}
              <div className="timeline-heatmap-total-header">Σ</div>
            </div>

            <div className="timeline-heatmap-body">
              {normalized.years.map((year) => (
                <div key={year} className="timeline-heatmap-row">
                  <div className="timeline-heatmap-year">{year}</div>
                  {monthLabels.map((m) => {
                    const key = `${year}-${m}`;
                    const count = normalized.monthMap.get(key) || 0;
                    const level = getHeatLevel(count);
                    return (
                      <div
                        key={key}
                        className={`timeline-heatmap-cell heat-${level}`}
                        title={`${key}: ${count}`}
                      />
                    );
                  })}
                  <div className="timeline-heatmap-total" title={`Всього за ${year}: ${yearTotals.get(year) || 0}`}>
                    {yearTotals.get(year) || 0}
                  </div>
                </div>
              ))}
            </div>

            <div className="timeline-heatmap-legend" aria-hidden="true">
              <span className="timeline-heatmap-legend-label">Менше</span>
              <div className="timeline-heatmap-legend-scale">
                {heatLegend.map((item) => (
                  <div key={item.level} className="timeline-heatmap-legend-item">
                    <span className={`timeline-heatmap-legend-swatch heat-${item.level}`} />
                    <span className="timeline-heatmap-legend-text">{item.label}</span>
                  </div>
                ))}
              </div>
              <span className="timeline-heatmap-legend-label">Більше</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

export const TopPerformers = memo(({ data, title, icon }) => {
  return (
    <div className="chart-container">
      <h4 className="chart-title">{title}</h4>
      <div className="performers-list">
        {data.map((item, index) => (
          <div 
            key={item.name} 
            className="performer-item"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className={`performer-rank rank-${index + 1}`}>
              {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
            </div>
            <div className="performer-avatar">{icon}</div>
            <div className="performer-info">
              <span className="performer-name">{item.name}</span>
              <span className="performer-detail">{item.detail}</span>
            </div>
            <div className="performer-score">{item.score}</div>
          </div>
        ))}
      </div>
    </div>
  );
});
