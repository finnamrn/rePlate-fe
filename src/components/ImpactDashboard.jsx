import React, { useState } from 'react';
import { Award, ArrowUpRight } from 'lucide-react';

export default function ImpactDashboard({ 
  metrics, 
  hotelName = 'Hotel Borobudur Jakarta',
  onOpenCsrReport 
}) {
  const [activeMetric, setActiveMetric] = useState('kg');

  const maxVal = Math.max(...metrics.weekly_savings.map(d => d[activeMetric]));
  const minVal = Math.min(...metrics.weekly_savings.map(d => d[activeMetric]));

  // SVG points calculation for smooth trend line
  const points = metrics.weekly_savings.map((d, i) => {
    const x = 40 + (i * (560 / (metrics.weekly_savings.length - 1)));
    const yRange = maxVal - minVal || 1;
    const y = 160 - ((d[activeMetric] - minVal) / yRange) * 110;
    return { x, y, val: d[activeMetric], day: d.day };
  });

  const pathD = points.reduce((acc, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} 175 L ${points[0].x} 175 Z`;

  return (
    <div>
      
      {/* Open Page Header */}
      <div className="page-header">
        <div>
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
            Environmental, Social & Governance (ESG)
          </div>
          <h1 className="page-title">Impact Analytics &mdash; {hotelName}</h1>
          <p className="page-subtitle">
            Automated quantification of rescued meals, landfill methane reduction, and community distribution
          </p>
        </div>

        <button
          onClick={onOpenCsrReport}
          className="btn btn-secondary"
          style={{ padding: '8px 14px', fontSize: '13px' }}
        >
          <Award style={{ width: '14px', height: '14px' }} />
          <span>MoU & Academic Specs</span>
        </button>
      </div>

      {/* Editorial Key Metrics (Open, natural hierarchy without heavy cards or colored borders) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '32px', marginBottom: '40px', paddingBottom: '28px', borderBottom: '1px solid var(--border-subtle)' }}>
        
        {/* Metric 1 */}
        <div>
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '4px' }}>
            Surplus Food Saved
          </span>
          <div className="num" style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
            {metrics.total_food_saved_kg.toLocaleString()}{' '}
            <span style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-secondary)' }}>kg</span>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--brand-forest)', fontWeight: 600, marginTop: '4px', display: 'flex', alignItems: 'center', gap: '2px' }}>
            <ArrowUpRight style={{ width: '13px', height: '13px' }} /> +18.4% vs previous cycle
          </p>
        </div>

        {/* Metric 2 */}
        <div>
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '4px' }}>
            Meals Delivered
          </span>
          <div className="num" style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
            {metrics.total_meals_served.toLocaleString()}{' '}
            <span style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-secondary)' }}>portions</span>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Delivered to 8 welfare institutions
          </p>
        </div>

        {/* Metric 3 */}
        <div>
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '4px' }}>
            Landfill CO2 Abated
          </span>
          <div className="num" style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
            {(metrics.co2_avoided_kg / 1000).toFixed(1)}{' '}
            <span style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-secondary)' }}>tons</span>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Avoided anaerobic methane generation
          </p>
        </div>

        {/* Metric 4 */}
        <div>
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '4px' }}>
            Tree Equivalency
          </span>
          <div className="num" style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
            155{' '}
            <span style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-secondary)' }}>seedlings</span>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Equivalent 10-year carbon sequestration
          </p>
        </div>

      </div>

      {/* Weekly Savings Trend Chart Panel */}
      <div className="panel" style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '20px', flexWrap: 'wrap', gap: '12px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '14px' }}>
          <div>
            <h2 className="section-title">Weekly Savings Trend</h2>
            <p className="section-desc">Daily surplus redistribution trajectory across the current operating cycle</p>
          </div>

          {/* Metric Selector Tabs */}
          <div style={{ display: 'flex', gap: '4px' }}>
            {[
              { id: 'kg', label: 'Food (kg)' },
              { id: 'meals', label: 'Meals' },
              { id: 'co2', label: 'CO2 (kg)' }
            ].map(tab => {
              const isActive = activeMetric === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveMetric(tab.id)}
                  style={{
                    padding: '5px 11px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: isActive ? 600 : 500,
                    backgroundColor: isActive ? 'var(--brand-primary-soft)' : 'transparent',
                    color: isActive ? 'var(--brand-primary)' : 'var(--text-secondary)',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean Line Chart */}
        <div style={{ width: '100%', height: '220px' }}>
          <svg viewBox="0 0 640 205" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
            <defs>
              <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C25327" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#C25327" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Subtle Guidelines */}
            <line x1="30" y1="50" x2="610" y2="50" stroke="#F0EFEA" strokeWidth="1" />
            <line x1="30" y1="105" x2="610" y2="105" stroke="#F0EFEA" strokeWidth="1" />
            <line x1="30" y1="175" x2="610" y2="175" stroke="#EBE8E1" strokeWidth="1" />

            {/* Area Fill */}
            <path d={areaD} fill="url(#trendGradient)" />

            {/* Main Trend Line */}
            <path
              d={pathD}
              fill="none"
              stroke="#C25327"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Data Points & Numbers */}
            {points.map((p, i) => (
              <g key={i}>
                <circle cx={p.x} cy={p.y} r="4" fill="#FFFFFF" stroke="#C25327" strokeWidth="2" />
                <text
                  x={p.x}
                  y={p.y - 10}
                  textAnchor="middle"
                  fill="var(--text-primary)"
                  fontSize="11"
                  fontWeight="700"
                  className="num"
                >
                  {p.val}
                </text>
                <text
                  x={p.x}
                  y={194}
                  textAnchor="middle"
                  fill="var(--text-muted)"
                  fontSize="11.5"
                  fontWeight="500"
                >
                  {p.day}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>

    </div>
  );
}
