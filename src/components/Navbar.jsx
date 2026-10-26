import React from 'react';
import { UtensilsCrossed, Heart, Truck, BarChart3, Info, Sparkles, Building2 } from 'lucide-react';
import { INITIAL_HOTELS } from '../data/mockData';

export default function Navbar({ 
  activePortal, 
  setActivePortal, 
  selectedHotel, 
  setSelectedHotel, 
  onTriggerAiDemo,
  onOpenSpecs
}) {
  const navItems = [
    { id: 'donor', label: 'Hotel Donor', icon: UtensilsCrossed },
    { id: 'shelter', label: 'Shelter Beneficiary', icon: Heart },
    { id: 'courier', label: 'Courier & Logistics', icon: Truck },
    { id: 'impact', label: 'ESG Dashboard', icon: BarChart3 }
  ];

  return (
    <header style={{ background: '#FFFFFF', borderBottom: '1px solid #E2E8F0', position: 'sticky', top: 0, zIndex: 50, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
      <div className="app-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '68px' }}>
        
        {/* Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #E98256 0%, #D77246 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: '18px', boxShadow: '0 2px 8px rgba(233,130,86,0.35)' }}>
            rP
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '20px', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em' }}>rePlate</span>
              <span className="badge badge-primary" style={{ fontSize: '10px' }}>Multi-Agent AI</span>
            </div>
            <p style={{ fontSize: '11px', color: '#64748B', fontWeight: 500 }}>Autonomous Food Surplus Redistribution</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav style={{ display: 'flex', gap: '4px', background: '#F8FAFC', padding: '4px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePortal === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePortal(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 14px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: isActive ? 700 : 600,
                  color: isActive ? '#E98256' : '#475569',
                  background: isActive ? '#FFFFFF' : 'transparent',
                  boxShadow: isActive ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                  transition: 'all 0.15s ease'
                }}
              >
                <Icon style={{ width: '16px', height: '16px', color: isActive ? '#E98256' : '#64748B' }} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Hotel Switcher (when on donor portal) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#F1F5F9', padding: '6px 12px', borderRadius: '10px' }}>
            <Building2 style={{ width: '14px', height: '14px', color: '#64748B' }} />
            <select
              value={selectedHotel?.id}
              onChange={(e) => {
                const found = INITIAL_HOTELS.find(h => h.id === e.target.value);
                if (found) setSelectedHotel(found);
              }}
              style={{ background: 'transparent', border: 'none', outline: 'none', fontSize: '12px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}
            >
              {INITIAL_HOTELS.map(h => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </div>

          {/* Quick AI Simulation Button */}
          <button
            onClick={onTriggerAiDemo}
            className="btn btn-primary"
            style={{ padding: '8px 14px', fontSize: '12px' }}
            title="Simulate Autonomous Multi-Agent Matching"
          >
            <Sparkles style={{ width: '14px', height: '14px' }} />
            <span>Simulate AI Match</span>
          </button>

          {/* Project Specs / MoU Modal Trigger */}
          <button
            onClick={onOpenSpecs}
            className="btn btn-secondary"
            style={{ padding: '8px 10px' }}
            title="Universitas Indonesia Project Info & MoU"
          >
            <Info style={{ width: '16px', height: '16px', color: '#475569' }} />
          </button>
        </div>

      </div>
    </header>
  );
}
