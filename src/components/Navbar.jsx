import React from 'react';
import { LogOut, Sun, Moon } from 'lucide-react';
import logoImg from '../assets/logo.png';

export default function Navbar({
  activePortal,
  setActivePortal,
  currentUser,
  onLogout,
  backendOnline,
  theme = 'dark',
  setTheme
}) {
  const userRole = currentUser?.role || 'Donor';

  const getRoleTabs = () => {
    if (userRole === 'Donor') {
      return [
        { id: 'impact', label: 'Dashboard' },
        { id: 'donor', label: 'Hotel Donor' }
      ];
    }
    if (userRole === 'Beneficiary') {
      return [
        { id: 'impact', label: 'Dashboard' },
        { id: 'shelter', label: 'Shelter Beneficiary' }
      ];
    }
    if (userRole === 'Courier') {
      return [
        { id: 'impact', label: 'Dashboard' },
        { id: 'courier', label: 'Courier & Route' }
      ];
    }
    return [
      { id: 'impact', label: 'Dashboard' },
      { id: 'admin', label: 'Admin Monitor' }
    ];
  };

  const tabs = getRoleTabs();

  return (
    <header style={{ padding: '16px 20px 10px 20px', maxWidth: '1080px', margin: '0 auto', width: '100%', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: '14px' }}>
      <div
        style={{
          flex: 1,
          backgroundColor: '#FFFBC6',
          borderRadius: '24px',
          padding: '8px 22px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
          boxShadow: '0 6px 20px rgba(0, 0, 0, 0.25)'
        }}
      >
        {/* Brand with logo.png */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <img
            src={logoImg}
            alt="rePlate Logo"
            style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }}
          />
          <div>
            <div
              className="replate-font"
              style={{
                fontSize: '22px',
                color: '#8D0E17',
                lineHeight: 1
              }}
            >
              rePlate
            </div>
            <div
              style={{
                fontSize: '10.5px',
                fontWeight: 600,
                color: '#8D0E17',
                marginTop: '1px',
                letterSpacing: '0.01em'
              }}
            >
              Food Surplus Redistribution
            </div>
          </div>
        </div>

        {/* Center Tabs */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          {tabs.map((tab) => {
            const isActive = activePortal === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActivePortal(tab.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '14.5px',
                  fontWeight: 700,
                  color: isActive ? '#FF7700' : '#8D0E17',
                  borderBottom: isActive ? '3px solid #FF7700' : '3px solid transparent',
                  padding: '6px 4px',
                  cursor: 'pointer',
                  fontFamily: "'Poppins', sans-serif",
                  transition: 'all 0.15s ease'
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Right Log Out Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={onLogout}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#FF7700',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '24px',
              padding: '8px 18px',
              fontSize: '13.5px',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: "'Poppins', sans-serif",
              boxShadow: '0 2px 8px rgba(255, 119, 0, 0.35)',
              transition: 'opacity 0.2s'
            }}
          >
            <span>Log Out</span>
            <LogOut style={{ width: '16px', height: '16px' }} />
          </button>
        </div>
      </div>

      {/* Circular Dark / Light Mode Toggle next to header with clean monochrome icon */}
      {setTheme && (
        <button
          type="button"
          onClick={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            backgroundColor: '#FFFBC6',
            border: 'none',
            boxShadow: '0 6px 20px rgba(0, 0, 0, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
            transition: 'transform 0.2s ease, box-shadow 0.2s ease',
            userSelect: 'none'
          }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          {theme === 'dark' ? (
            <Sun style={{ width: '22px', height: '22px', color: '#8D0E17', strokeWidth: 2.2 }} />
          ) : (
            <Moon style={{ width: '22px', height: '22px', color: '#8D0E17', strokeWidth: 2.2 }} />
          )}
        </button>
      )}
    </header>
  );
}
