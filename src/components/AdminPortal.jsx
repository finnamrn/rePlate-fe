import React, { useEffect, useState } from 'react';
import { Building2, HeartHandshake, RefreshCw, MapPin, KeyRound } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export default function AdminPortal({
  localListings = [],
  localBeneficiaries = [],
  onRematchLocal
}) {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadOverview = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/overview`);
      if (res.ok) {
        const data = await res.json();
        setOverview(data);
      }
    } catch {
      // Fallback to local state if offline
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, [localListings.length, localBeneficiaries.length]);

  const handleRematch = async (listingId) => {
    try {
      await fetch(`${API_BASE_URL}/api/admin/rematch/${listingId}`, { method: 'POST' });
      await loadOverview();
    } catch {
      if (onRematchLocal) onRematchLocal(listingId);
    }
  };

  const registeredHotels = (() => {
    try {
      const reg = JSON.parse(localStorage.getItem('replate_registered_users') || '[]');
      return reg.filter(u => String(u.role || '').toLowerCase() === 'donor');
    } catch {
      return [];
    }
  })();

  const hotels = (overview?.hotels && overview.hotels.length > 0) ? overview.hotels : registeredHotels;
  const beneficiaries = (overview?.beneficiaries && overview.beneficiaries.length > 0) ? overview.beneficiaries : localBeneficiaries;
  const listings = (overview?.listings && overview.listings.length > 0) ? overview.listings : localListings;

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif" }}>
      {/* 1. Header Banner matching design system */}
      <div
        style={{
          backgroundColor: '#FFFBC6',
          borderRadius: '20px',
          padding: '26px 34px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
          marginBottom: '20px',
          boxSizing: 'border-box'
        }}
      >
        <div>
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#FF7700', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
            Admin Command &amp; Matching Audit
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
            Multi-Listing &amp; Beneficiary Allocation Monitor
          </h1>
          <p style={{ fontSize: '13.5px', color: '#3C0000', margin: 0, fontWeight: 500 }}>
            Inspect all registered hotels, beneficiary dietary/capacity constraints, OSRM distances, and match assignments
          </p>
        </div>

        <button
          type="button"
          onClick={loadOverview}
          disabled={loading}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#FF7700',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '24px',
            padding: '10px 22px',
            fontSize: '13px',
            fontWeight: 700,
            cursor: loading ? 'not-allowed' : 'pointer',
            boxShadow: '0 4px 12px rgba(255, 119, 0, 0.35)',
            transition: 'all 0.15s ease'
          }}
        >
          <RefreshCw style={{ width: '15px', height: '15px', animation: loading ? 'spin 1s linear infinite' : 'none' }} />
          <span>{loading ? 'Refreshing...' : 'Refresh System State'}</span>
        </button>
      </div>

      {/* Summary Counters */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        <div className="panel">
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Registered Hotels</span>
          <strong className="num" style={{ fontSize: '24px', display: 'block', marginTop: '4px' }}>{hotels.length}</strong>
        </div>
        <div className="panel">
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Registered Beneficiaries</span>
          <strong className="num" style={{ fontSize: '24px', display: 'block', marginTop: '4px' }}>{beneficiaries.length}</strong>
        </div>
        <div className="panel">
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Total Posted Listings</span>
          <strong className="num" style={{ fontSize: '24px', display: 'block', marginTop: '4px' }}>{listings.length}</strong>
        </div>
        <div className="panel">
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Matched / Delivered</span>
          <strong className="num" style={{ fontSize: '24px', color: 'var(--brand-forest)', display: 'block', marginTop: '4px' }}>
            {listings.filter(l => l.status === 'Matched' || l.status === 'Delivered').length}
          </strong>
        </div>
      </div>

      {/* All Listings & Match Matrix */}
      <div className="panel" style={{ padding: 0, overflow: 'hidden', marginBottom: '32px' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-subtle)', backgroundColor: 'var(--surface)' }}>
          <h2 className="section-title" style={{ fontSize: '18px', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
            All Hotel Surplus Listings &amp; Match Assignments
          </h2>
          <p className="section-desc" style={{ marginTop: '4px', fontSize: '12.5px' }}>
            Verify which hotel posted each batch, which beneficiary matched, OSRM distance/ETA, and unique match PIN
          </p>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)', fontSize: '12px' }}>
                <th style={{ padding: '12px 16px' }}>Source Hotel</th>
                <th style={{ padding: '12px 16px' }}>Food Batch &amp; Date</th>
                <th style={{ padding: '12px 16px' }}>Portions / Weight</th>
                <th style={{ padding: '12px 16px' }}>Matched Beneficiary</th>
                <th style={{ padding: '12px 16px' }}>OSRM Route</th>
                <th style={{ padding: '12px 16px' }}>Match PIN</th>
                <th style={{ padding: '12px 16px' }}>Status &amp; Action</th>
              </tr>
            </thead>
            <tbody>
              {listings.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No listings posted yet across any hotel.
                  </td>
                </tr>
              ) : (
                listings.map((item, idx) => (
                  <tr key={item.id || idx} style={{ borderBottom: idx === listings.length - 1 ? 'none' : '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '12px 16px' }}>
                      <strong style={{ display: 'block' }}>{item.hotel_name}</strong>
                      <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{item.hotel_address}</span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <strong style={{ display: 'block' }}>{item.food_title}</strong>
                      <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{item.batch_date} &bull; {item.category}</span>
                    </td>
                    <td style={{ padding: '12px 16px' }} className="num">
                      {item.portion_count} svgs ({item.weight_kg} kg)
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      {item.matched_beneficiary ? (
                        <div>
                          <strong style={{ color: 'var(--brand-forest)', display: 'block' }}>{item.matched_beneficiary}</strong>
                          <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{item.beneficiary_address}</span>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>Unmatched</span>
                      )}
                    </td>
                    <td style={{ padding: '12px 16px' }} className="num">
                      {item.distance_km ? `${item.distance_km} km (${item.eta_mins} min)` : '—'}
                    </td>
                    <td style={{ padding: '12px 16px' }} className="num">
                      {item.verification_pin ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}>
                          <KeyRound style={{ width: '12px', height: '12px' }} />
                          {item.verification_pin}
                        </span>
                      ) : '—'}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className={`status-pill ${item.status === 'Matched' || item.status === 'Delivered' ? 'status-pill-matched' : 'status-pill-neutral'}`}>
                          {item.status}
                        </span>
                        {item.status === 'Pending' && (
                          <button
                            type="button"
                            onClick={() => handleRematch(item.id)}
                            className="btn btn-secondary"
                            style={{ padding: '4px 8px', fontSize: '11px' }}
                          >
                            Run Match
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Registered Hotels & Beneficiaries Side-by-Side */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        <div className="panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Building2 style={{ width: '16px', height: '16px', color: 'var(--brand-primary)' }} />
            <h2 className="section-title">Registered Hotels (Donors)</h2>
          </div>
          {hotels.length === 0 ? (
            <p style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>No hotels signed up yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {hotels.map(h => (
                <div key={h.id} style={{ padding: '10px', borderRadius: '6px', backgroundColor: 'var(--surface-subtle)', fontSize: '12.5px' }}>
                  <strong>{h.organization_name || h.full_name || h.name}</strong>
                  <div style={{ color: 'var(--text-secondary)', marginTop: '2px' }}>
                    <MapPin style={{ width: '11px', height: '11px', display: 'inline', marginRight: '3px' }} />
                    {h.address} ({h.latitude}, {h.longitude})
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <HeartHandshake style={{ width: '16px', height: '16px', color: 'var(--brand-forest)' }} />
            <h2 className="section-title">Registered Beneficiaries &amp; Constraints</h2>
          </div>
          {beneficiaries.length === 0 ? (
            <p style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>No beneficiaries signed up yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {beneficiaries.map(b => {
                const c = b.constraints || b;
                return (
                  <div key={b.id || b.beneficiary_id} style={{ padding: '10px', borderRadius: '6px', backgroundColor: 'var(--surface-subtle)', fontSize: '12.5px' }}>
                    <strong>{b.organization_name || b.full_name}</strong>
                    <div style={{ color: 'var(--text-secondary)', marginTop: '2px' }}>
                      {b.address} ({b.latitude}, {b.longitude})
                    </div>
                    <div style={{ fontSize: '11.5px', color: 'var(--brand-forest)', marginTop: '4px', fontWeight: 600 }}>
                      Max: {c.max_capacity_servings ?? 50} servings &bull; {c.requires_halal ? 'Halal Only' : 'Any'} &bull; {c.requires_vegetarian ? 'Vegetarian Only' : 'Non-Veg OK'}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}