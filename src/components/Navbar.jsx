import React, { useState } from 'react';
import { 
  UtensilsCrossed, 
  Heart, 
  Truck, 
  BarChart3, 
  Play, 
  Building2, 
  LogIn, 
  LogOut, 
  ChevronDown 
} from 'lucide-react';

const ALL_NAV_ITEMS = [
  { id: 'donor', label: 'Hotel Donor', icon: UtensilsCrossed, roles: ['Donor'] },
  { id: 'shelter', label: 'Shelter Beneficiary', icon: Heart, roles: ['Beneficiary'] },
  { id: 'courier', label: 'Courier & Route', icon: Truck, roles: ['Courier'] },
  { id: 'impact', label: 'Impact Analytics', icon: BarChart3, roles: ['Donor'] }
];

export default function Navbar({ 
  activePortal, 
  setActivePortal, 
  onTriggerAiDemo,
  currentUser,
  onOpenAuthModal,
  onLogout,
  backendOnline
}) {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const userRole = currentUser?.role || '';
  const visibleNavItems = ALL_NAV_ITEMS.filter(item => item.roles.includes(userRole));

  const getRoleBadge = (role) => {
    switch (role) {
      case 'Donor':
        return { label: 'Donor', bg: 'var(--brand-primary-soft)', border: 'var(--brand-primary-line)', color: 'var(--brand-primary)' };
      case 'Beneficiary':
        return { label: 'Beneficiary', bg: 'var(--brand-forest-soft)', border: 'var(--brand-forest-line)', color: 'var(--brand-forest)' };
      case 'Courier':
        return { label: 'Courier', bg: 'var(--brand-amber-soft)', border: 'var(--brand-amber-line)', color: 'var(--brand-amber)' };
      default:
        return { label: 'Member', bg: 'var(--surface-subtle)', border: 'var(--border-subtle)', color: 'var(--text-secondary)' };
    }
  };

  return (
    <header style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid var(--border-subtle)', position: 'sticky', top: 0, zIndex: 40 }}>
      <div className="app-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: '60px', padding: '10px 24px', flexWrap: 'wrap', gap: '12px' }}>
        
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            className="logo-placeholder"
            style={{ cursor: visibleNavItems.length > 0 ? 'pointer' : 'default' }}
            onClick={() => {
              if (visibleNavItems.length > 0) setActivePortal(visibleNavItems[0].id);
            }}
          >
            <span>re</span><span className="logo-accent">Plate</span>
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', borderLeft: '1px solid var(--border-subtle)', paddingLeft: '10px' }}>
            Food Surplus Redistribution
          </span>
        </div>

        {/* RBAC-Filtered Navigation Tabs */}
        {visibleNavItems.length > 0 && (
          <nav style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePortal === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActivePortal(item.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '7px 12px',
                    borderRadius: '6px',
                    fontSize: '13px',
                    fontWeight: isActive ? 600 : 500,
                    color: isActive ? 'var(--brand-primary)' : 'var(--text-secondary)',
                    backgroundColor: isActive ? 'var(--brand-primary-soft)' : 'transparent',
                    transition: 'all 0.15s ease',
                    whiteSpace: 'nowrap',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <Icon style={{ width: '14px', height: '14px', color: isActive ? 'var(--brand-primary)' : 'var(--text-muted)' }} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Right Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          
          {/* Bound Organization Pill (1 User = 1 Organization, no dropdown switcher) */}
          {currentUser && (
            <div 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '6px', 
                padding: '6px 10px', 
                borderRadius: '6px',
                border: '1px solid var(--border-subtle)',
                backgroundColor: 'var(--surface-subtle)'
              }}
              title={currentUser.address || currentUser.organization_name}
            >
              <Building2 style={{ width: '13px', height: '13px', color: 'var(--text-muted)' }} />
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                {currentUser.organization_name || currentUser.name}
              </span>
            </div>
          )}

          {/* Quick Simulation Trigger (Donor only) */}
          {currentUser?.role === 'Donor' && (
            <button
              onClick={() => onTriggerAiDemo()}
              className="btn btn-primary"
              style={{ padding: '6px 12px', fontSize: '12.5px' }}
              title="Post sample batch and run AI matching"
            >
              <Play style={{ width: '12px', height: '12px' }} />
              <span>Simulate Match</span>
            </button>
          )}

          {/* User Auth Section */}
          {currentUser ? (
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '5px 10px',
                  borderRadius: '6px',
                  border: '1px solid var(--border-subtle)',
                  backgroundColor: 'var(--surface)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <div 
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--brand-primary-soft)',
                    border: '1px solid var(--brand-primary-line)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: 'var(--brand-primary)'
                  }}
                >
                  {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div style={{ textAlign: 'left', lineHeight: 1.1 }}>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {currentUser.name}
                  </div>
                  <div style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>
                    {backendOnline ? 'API Connected' : 'Local Mode'}
                  </div>
                </div>
                {(() => {
                  const badge = getRoleBadge(currentUser.role);
                  return (
                    <span 
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        padding: '2px 6px',
                        borderRadius: '4px',
                        backgroundColor: badge.bg,
                        border: `1px solid ${badge.border}`,
                        color: badge.color,
                        textTransform: 'uppercase'
                      }}
                    >
                      {badge.label}
                    </span>
                  );
                })()}
                <ChevronDown style={{ width: '12px', height: '12px', color: 'var(--text-muted)' }} />
              </button>

              {/* User Dropdown Menu */}
              {isUserMenuOpen && (
                <>
                  <div 
                    style={{ position: 'fixed', inset: 0, zIndex: 45 }} 
                    onClick={() => setIsUserMenuOpen(false)} 
                  />
                  <div 
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: '110%',
                      width: '240px',
                      backgroundColor: '#FFFFFF',
                      borderRadius: '8px',
                      border: '1px solid var(--border-subtle)',
                      boxShadow: 'var(--shadow-overlay)',
                      padding: '8px',
                      zIndex: 50,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px'
                    }}
                  >
                    <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--border-subtle)', marginBottom: '4px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {currentUser.organization_name || currentUser.name}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {currentUser.email}
                      </div>
                      {currentUser.address && (
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                          {currentUser.address}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onLogout();
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 10px',
                        borderRadius: '6px',
                        border: 'none',
                        background: 'transparent',
                        fontSize: '12px',
                        color: 'var(--brand-danger)',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--brand-danger-soft)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <LogOut style={{ width: '14px', height: '14px' }} />
                      <span>Keluar (Logout)</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={() => onOpenAuthModal('login')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  backgroundColor: 'transparent',
                  color: 'var(--text-primary)',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  border: '1px solid var(--border-subtle)',
                  cursor: 'pointer'
                }}
              >
                <LogIn style={{ width: '13px', height: '13px', color: 'var(--text-muted)' }} />
                <span>Masuk</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuthModal('signup')}
                style={{
                  padding: '6px 14px',
                  borderRadius: '6px',
                  backgroundColor: 'var(--brand-primary)',
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                Daftar
              </button>
            </div>
          )}

        </div>

      </div>
    </header>
  );
}