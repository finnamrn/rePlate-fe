import React, { useState } from 'react';
import { 
  UtensilsCrossed, 
  Heart, 
  Truck, 
  BarChart3, 
  FileText, 
  Play, 
  Building2, 
  LogIn, 
  LogOut, 
  User as UserIcon, 
  ChevronDown 
} from 'lucide-react';
import { INITIAL_HOTELS } from '../data/mockData';

export default function Navbar({ 
  activePortal, 
  setActivePortal, 
  selectedHotel, 
  setSelectedHotel, 
  onTriggerAiDemo,
  onOpenSpecs,
  currentUser,
  onOpenAuthModal,
  onLogout
}) {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const navItems = [
    { id: 'donor', label: 'Hotel Donor', icon: UtensilsCrossed },
    { id: 'shelter', label: 'Shelter Beneficiary', icon: Heart },
    { id: 'courier', label: 'Courier & Route', icon: Truck },
    { id: 'impact', label: 'Impact Analytics', icon: BarChart3 }
  ];

  const getRoleBadge = (role) => {
    switch (role) {
      case 'donor':
        return { label: 'Donor', bg: 'var(--brand-primary-soft)', border: 'var(--brand-primary-line)', color: 'var(--brand-primary)' };
      case 'shelter':
        return { label: 'Shelter', bg: 'var(--brand-forest-soft)', border: 'var(--brand-forest-line)', color: 'var(--brand-forest)' };
      case 'courier':
        return { label: 'Kurir', bg: 'var(--brand-amber-soft)', border: 'var(--brand-amber-line)', color: 'var(--brand-amber)' };
      default:
        return { label: 'Member', bg: 'var(--surface-subtle)', border: 'var(--border-subtle)', color: 'var(--text-secondary)' };
    }
  };

  return (
    <header style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid var(--border-subtle)', position: 'sticky', top: 0, zIndex: 40 }}>
      <div className="app-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: '60px', padding: '10px 24px', flexWrap: 'wrap', gap: '12px' }}>
        
        {/* Simple Brand Placeholder */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="logo-placeholder" style={{ cursor: 'pointer' }} onClick={() => setActivePortal('donor')}>
            <span>re</span><span className="logo-accent">Plate</span>
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', borderLeft: '1px solid var(--border-subtle)', paddingLeft: '10px' }}>
            Food Surplus Redistribution
          </span>
        </div>

        {/* Quiet Navigation Tabs */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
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

        {/* Right Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          
          {/* Hotel Context Selector */}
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
          >
            <Building2 style={{ width: '13px', height: '13px', color: 'var(--text-muted)' }} />
            <select
              value={selectedHotel?.id}
              onChange={(e) => {
                const found = INITIAL_HOTELS.find(h => h.id === e.target.value);
                if (found) setSelectedHotel(found);
              }}
              aria-label="Select Donor Hotel"
              style={{ 
                background: 'transparent', 
                border: 'none', 
                outline: 'none', 
                fontSize: '12px', 
                fontWeight: 600, 
                color: 'var(--text-primary)', 
                cursor: 'pointer' 
              }}
            >
              {INITIAL_HOTELS.map(h => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </div>

          {/* Quick Simulation Trigger */}
          <button
            onClick={onTriggerAiDemo}
            className="btn btn-primary"
            style={{ padding: '6px 12px', fontSize: '12.5px' }}
            title="Simulate autonomous matching"
          >
            <Play style={{ width: '12px', height: '12px' }} />
            <span>Simulate Match</span>
          </button>

          {/* Specs modal trigger */}
          <button
            onClick={onOpenSpecs}
            className="btn btn-secondary"
            style={{ padding: '6px 10px', fontSize: '12px' }}
            title="View Project Specifications & MoU"
          >
            <FileText style={{ width: '13px', height: '13px', color: 'var(--text-secondary)' }} />
            <span>MoU</span>
          </button>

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
                  <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', maxWidth: '110px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {currentUser.name}
                  </div>
                  <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', maxWidth: '110px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {currentUser.organization_name || currentUser.role}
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
                      width: '230px',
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
                      {currentUser.phone && (
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                          Telp: {currentUser.phone}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        if (currentUser.role === 'donor') setActivePortal('donor');
                        else if (currentUser.role === 'shelter') setActivePortal('shelter');
                        else if (currentUser.role === 'courier') setActivePortal('courier');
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
                        color: 'var(--text-primary)',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--surface-subtle)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <UserIcon style={{ width: '14px', height: '14px', color: 'var(--brand-primary)' }} />
                      <span>Buka Portal Saya ({currentUser.role})</span>
                    </button>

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
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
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
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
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
