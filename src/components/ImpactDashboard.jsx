import React, { useState } from 'react';
import { BarChart3, TrendingUp, Leaf, Award, Download, Users, Scale, FileText, CheckCircle2 } from 'lucide-react';

export default function ImpactDashboard({ 
  metrics, 
  hotelName = 'Hotel Borobudur',
  onOpenCsrReport 
}) {
  const [activeMetric, setActiveMetric] = useState('kg'); // 'kg' | 'meals' | 'co2'

  const maxVal = Math.max(...metrics.weekly_savings.map(d => d[activeMetric]));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', padding: '24px 0' }}>
      
      {/* Top Banner */}
      <div className="card card-hero" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span className="badge badge-primary" style={{ marginBottom: '8px' }}>Executive ESG & Sustainability Analytics</span>
          <h1 style={{ fontSize: '26px', color: '#0F172A' }}>Impact Dashboard — {hotelName}</h1>
          <p style={{ fontSize: '13px', color: '#64748B' }}>
            Automated Corporate Social Responsibility (CSR) & Methane Landfill Abatement Tracking
          </p>
        </div>
        <button
          onClick={onOpenCsrReport}
          className="btn btn-primary"
          style={{ padding: '10px 18px', fontSize: '13px' }}
        >
          <Award style={{ width: '16px', height: '16px' }} />
          <span>Generate CSR ESG Certificate</span>
        </button>
      </div>

      {/* 4 Stat Hero Cards */}
      <div className="grid-4">
        
        {/* Food Saved */}
        <div className="card" style={{ borderLeft: '4px solid #E98256' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Food Rescued</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#FFF1E8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Scale style={{ width: '18px', height: '18px', color: '#E98256' }} />
            </div>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 900, color: '#0F172A' }}>
            {metrics.total_food_saved_kg.toLocaleString()} <span style={{ fontSize: '16px', color: '#64748B', fontWeight: 600 }}>kg</span>
          </div>
          <p style={{ fontSize: '12px', color: '#10B981', fontWeight: 600, marginTop: '4px' }}>
            +18.4% vs previous cycle
          </p>
        </div>

        {/* Meals Served */}
        <div className="card" style={{ borderLeft: '4px solid #10B981' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Meals Served</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#ECFDF5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users style={{ width: '18px', height: '18px', color: '#10B981' }} />
            </div>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 900, color: '#0F172A' }}>
            {metrics.total_meals_served.toLocaleString()} <span style={{ fontSize: '16px', color: '#64748B', fontWeight: 600 }}>portions</span>
          </div>
          <p style={{ fontSize: '12px', color: '#10B981', fontWeight: 600, marginTop: '4px' }}>
            To 8 partner orphanages
          </p>
        </div>

        {/* CO2 Prevented */}
        <div className="card" style={{ borderLeft: '4px solid #F59E0B' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>CO2 Abated</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Leaf style={{ width: '18px', height: '18px', color: '#F59E0B' }} />
            </div>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 900, color: '#0F172A' }}>
            {(metrics.co2_avoided_kg / 1000).toFixed(1)} <span style={{ fontSize: '16px', color: '#64748B', fontWeight: 600 }}>tons</span>
          </div>
          <p style={{ fontSize: '12px', color: '#10B981', fontWeight: 600, marginTop: '4px' }}>
            Landfill methane reduction
          </p>
        </div>

        {/* Environmental Equivalents */}
        <div className="card" style={{ borderLeft: '4px solid #3B82F6' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Equivalency</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Award style={{ width: '18px', height: '18px', color: '#3B82F6' }} />
            </div>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 900, color: '#0F172A' }}>
            155 <span style={{ fontSize: '16px', color: '#64748B', fontWeight: 600 }}>Trees</span>
          </div>
          <p style={{ fontSize: '12px', color: '#64748B', fontWeight: 600, marginTop: '4px' }}>
            Carbon offset equivalent
          </p>
        </div>

      </div>

      {/* Main Chart Section: Weekly Trend */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ fontSize: '18px' }}>Weekly Food Waste Abatement Trend</h2>
            <p style={{ fontSize: '12px', color: '#64748B' }}>Daily distribution metrics throughout the week</p>
          </div>

          {/* Toggle metric */}
          <div style={{ display: 'flex', gap: '4px', background: '#F1F5F9', padding: '4px', borderRadius: '8px' }}>
            {[
              { id: 'kg', label: 'Food (kg)' },
              { id: 'meals', label: 'Meals' },
              { id: 'co2', label: 'CO2 (kg)' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveMetric(tab.id)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 700,
                  background: activeMetric === tab.id ? '#FFFFFF' : 'transparent',
                  color: activeMetric === tab.id ? '#0F172A' : '#64748B',
                  boxShadow: activeMetric === tab.id ? '0 1px 2px rgba(0,0,0,0.06)' : 'none'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Bar Chart */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '220px', padding: '16px 8px 0', borderBottom: '1px solid #E2E8F0', gap: '16px' }}>
          {metrics.weekly_savings.map((d, i) => {
            const val = d[activeMetric];
            const heightPct = Math.round((val / maxVal) * 100);
            return (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#334155', marginBottom: '6px' }}>
                  {val}
                </span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: '48px',
                    height: `${heightPct}%`,
                    background: activeMetric === 'kg' ? 'linear-gradient(180deg, #E98256 0%, #D77246 100%)' :
                                activeMetric === 'meals' ? 'linear-gradient(180deg, #10B981 0%, #059669 100%)' :
                                'linear-gradient(180deg, #F59E0B 0%, #D97706 100%)',
                    borderRadius: '8px 8px 0 0',
                    transition: 'height 0.4s ease'
                  }}
                />
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', marginTop: '8px' }}>
                  {d.day}
                </span>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
