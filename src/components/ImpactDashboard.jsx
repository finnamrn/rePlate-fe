import React, { useState } from 'react';
import { Info } from 'lucide-react';

export default function ImpactDashboard({ metrics, hotelName }) {
  const [chartMetric, setChartMetric] = useState('kg');

  const totalKg = Number(metrics?.total_food_saved_kg || 0);
  const totalMeals = Number(metrics?.total_meals_served || 0);
  const co2Kg = Number(metrics?.co2_avoided_kg || 0);
  const co2Tons = (co2Kg / 1000).toFixed(3);
  const treeSeedlings = Math.round(co2Kg / 21.77);
  const weeklyData = Array.isArray(metrics?.weekly_savings) ? metrics.weekly_savings : [];

  if (totalKg <= 0) {
    return (
      <div style={{ fontFamily: "'Poppins', sans-serif" }}>
        <div
          style={{
            backgroundColor: '#FFFBC6',
            borderRadius: '20px',
            padding: '26px 34px',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
            marginBottom: '20px',
            boxSizing: 'border-box'
          }}
        >
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#FF7700', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
            Sustainability &amp; ESG Environmental Impact
          </div>
          <h1
            style={{
              fontSize: '30px',
              fontWeight: 800,
              color: '#8D0E17',
              margin: '2px 0 6px 0',
              lineHeight: 1.2
            }}
          >
            {hotelName} &mdash; Impact Analytics
          </h1>
          <p style={{ fontSize: '13.5px', color: '#3C0000', margin: 0, fontWeight: 500 }}>
            Verified data computed from confirmed rescued &amp; delivered surplus food batches
          </p>
        </div>

        <div className="panel" style={{ padding: '40px 24px', textAlign: 'center' }}>
          <h2 className="section-title" style={{ marginBottom: '6px' }}>No Rescued Food Batches Yet</h2>
          <p className="section-desc" style={{ maxWidth: '480px', margin: '0 auto' }}>
            Impact analytics, landfill CO2 abatement, tree seedling equivalency, and daily trend charts will appear automatically once at least one surplus batch is matched to a beneficiary shelter.
          </p>
        </div>
      </div>
    );
  }

  const maxVal = Math.max(
    1,
    ...weeklyData.map(d => (chartMetric === 'kg' ? d.kg : chartMetric === 'meals' ? d.meals : d.co2))
  );

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif" }}>
      <div
        style={{
          backgroundColor: '#FFFBC6',
          borderRadius: '20px',
          padding: '26px 34px',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
          marginBottom: '20px',
          boxSizing: 'border-box'
        }}
      >
        <div style={{ fontSize: '13px', fontWeight: 700, color: '#FF7700', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
          Sustainability &amp; ESG Environmental Impact
        </div>
        <h1
          style={{
            fontSize: '30px',
            fontWeight: 800,
            color: '#8D0E17',
            margin: '2px 0 6px 0',
            lineHeight: 1.2
          }}
        >
          {hotelName} &mdash; Impact Analytics
        </h1>
        <p style={{ fontSize: '13.5px', color: '#3C0000', margin: 0, fontWeight: 500 }}>
          Computed exclusively from verified matched &amp; delivered batches
        </p>
      </div>

      {/* 4 Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div className="panel">
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
            Surplus Food Saved
          </span>
          <strong className="num" style={{ fontSize: '26px', color: 'var(--text-primary)' }}>
            {totalKg.toFixed(1)} kg
          </strong>
        </div>

        <div className="panel">
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
            Meals Matched / Delivered
          </span>
          <strong className="num" style={{ fontSize: '26px', color: 'var(--brand-primary)' }}>
            {totalMeals} portions
          </strong>
        </div>

        <div className="panel">
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
            Landfill CO2 Abated
          </span>
          <strong className="num" style={{ fontSize: '26px', color: 'var(--brand-forest)' }}>
            {co2Tons} tons
          </strong>
          <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)', display: 'block', marginTop: '4px' }}>
            ({co2Kg.toFixed(2)} kg CO2e)
          </span>
        </div>

        <div className="panel">
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
            Tree Equivalency
          </span>
          <strong className="num" style={{ fontSize: '26px', color: 'var(--brand-forest)' }}>
            {treeSeedlings} seedlings
          </strong>
          <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)', display: 'block', marginTop: '4px' }}>
            Equivalent 10-year carbon sequestration
          </span>
        </div>
      </div>

      {/* Methodology & Calculation Explanation Box */}
      <div
        className="panel"
        style={{
          marginBottom: '28px',
          backgroundColor: 'var(--surface-subtle)',
          borderLeft: '3px solid var(--brand-forest)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <Info style={{ width: '16px', height: '16px', color: 'var(--brand-forest)' }} />
          <strong style={{ fontSize: '13.5px', color: 'var(--text-primary)' }}>
            How ESG Metrics Are Calculated
          </strong>
        </div>
        <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12.5px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <li>
            <strong>Landfill CO2 Abated ({co2Kg.toFixed(2)} kg CO2e):</strong> Computed as{' '}
            <code>Food Weight (kg) &times; 2.5 kg CO2e/kg</code> (FAO/UNEP emission factor for avoided anaerobic methane generation when organic food waste is diverted from landfills).
          </li>
          <li>
            <strong>Tree Seedling Equivalency ({treeSeedlings} seedlings):</strong> Computed as{' '}
            <code>Total CO2 Abated (kg) &divide; 21.77 kg CO2/tree</code> (US EPA Greenhouse Gas Equivalencies standard for urban tree seedlings grown for 10 years, where ~3,375 kg CO2e equals ~155 seedlings).
          </li>
        </ul>
      </div>

      {/* Date-Based Daily Savings Chart */}
      <div className="panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
          <div>
            <h2 className="section-title">Daily Rescue Trend (By Batch Date)</h2>
            <p className="section-desc">Aggregated from the batch date entered when logging surplus food</p>
          </div>

          <div style={{ display: 'flex', gap: '6px' }}>
            {[
              { id: 'kg', label: 'Food (kg)' },
              { id: 'meals', label: 'Meals' },
              { id: 'co2', label: 'CO2 (kg)' }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setChartMetric(tab.id)}
                className={chartMetric === tab.id ? 'btn btn-primary' : 'btn btn-secondary'}
                style={{ padding: '6px 12px', fontSize: '12px' }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '14px', height: '190px', paddingTop: '16px' }}>
          {weeklyData.map((d, idx) => {
            const val = chartMetric === 'kg' ? d.kg : chartMetric === 'meals' ? d.meals : d.co2;
            const heightPct = Math.max(8, Math.round((val / maxVal) * 100));
            return (
              <div key={d.date || idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', height: '100%', justifyContent: 'flex-end' }}>
                <span className="num" style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {Number(val).toFixed(chartMetric === 'meals' ? 0 : 1)}
                </span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: '48px',
                    height: `${heightPct}%`,
                    backgroundColor: 'var(--brand-forest)',
                    borderRadius: '6px 6px 0 0',
                    transition: 'height 0.25s ease'
                  }}
                />
                <span className="num" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {d.date}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}