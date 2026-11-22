import React from 'react';
import { Utensils, HeartHandshake, Truck, BarChart3, ShieldCheck, LogOut } from 'lucide-react';

const PORTAL_TABS = [
  { id: 'donor', label: 'Hotel Donor', icon: Utensils, roles: ['Donor'] },
  { id: 'impact', label: 'Impact Analytics', icon: BarChart3, roles: ['Donor'] },
  { id: 'shelter', label: 'Shelter Beneficiary', icon: HeartHandshake, roles: ['Beneficiary'] },
  { id: 'courier', label: 'Courier & Route', icon: Truck, roles: ['Courier'] },
  { id: 'admin', label: 'Admin Monitor', icon: ShieldCheck, roles: ['Admin'] }
];

export default function Navbar({
  activePortal,
  setActivePortal,
  currentUser,
  onLogout,
  backendOnline
}) {
  const userRole = currentUser?.role || 'Donor';
  const visibleTabs = PORTAL_TABS.filter(tab => tab.roles.includes(userRole));
  const orgDisplay = currentUser?.organization_name || currentUser?.name || 'Organization';

  return (
    <header
      style={{
        backgroundColor: 'var(--surface)',
        borderBottom: '1px solid var(--border-subtle)',
        position: 'sticky',
        top: 0,
        zIndex: 40
      }}
    >
      <div
        className="app-container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: '60px',
          gap: '16px',
          flexWrap: 'wrap',
          paddingTop: '8px',
          paddingBottom: '8px'
        }}
      >
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span className="brand-wordmark" style={{ fontSize: '19px' }}>rePlate</span>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Food Surplus Redistribution
          </span>
        </div>

        {/* Role-Isolated Navigation Tabs */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {visibleTabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activePortal === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActivePortal(tab.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 12px',
                  borderRadius: '7px',
                  fontSize: '13px',
                  fontWeight: 600,
                  backgroundColor: isActive ? 'var(--brand-primary-soft)' : 'transparent',
                  color: isActive ? 'var(--brand-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                <Icon style={{ width: '15px', height: '15px' }} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right User & Connection Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              padding: '5px 10px',
              borderRadius: '6px',
              backgroundColor: 'var(--surface-subtle)',
              border: '1px solid var(--border-subtle)',
              fontSize: '12px',
              fontWeight: 600,
              color: 'var(--text-primary)'
            }}
          >
            {orgDisplay}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '4px 10px',
              borderRadius: '8px',
              border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--surface)'
            }}
          >
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.2 }}>
                {currentUser?.name}
              </div>
              <div style={{ fontSize: '10.5px', color: backendOnline ? 'var(--brand-forest)' : 'var(--text-muted)' }}>
                {backendOnline ? 'API Connected' : 'Local Mode'} &bull; {userRole}
              </div>
            </div>

            <button
              type="button"
              onClick={onLogout}
              title="Log out"
              className="btn btn-secondary"
              style={{ padding: '5px 8px', fontSize: '11.5px' }}
            >
              <LogOut style={{ width: '13px', height: '13px' }} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}