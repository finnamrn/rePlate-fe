import React, { useState, useEffect } from 'react';
import { CheckCircle2, MapPin, Building2, ShieldCheck } from 'lucide-react';
import DynamicQrCode from './DynamicQrCode';
import beneficiaryBg from '../assets/beneficiary bg.png';

export default function ShelterPortal({ 
  beneficiaryUser,
  shelterConstraints, 
  claimedBatches, 
  onUpdatePreferences, 
  onVerifyHandover
}) {
  const [halalOnly, setHalalOnly] = useState(shelterConstraints?.requires_halal ?? true);
  const [vegetarian, setVegetarian] = useState(shelterConstraints?.requires_vegetarian ?? false);
  const [maxCapacity, setMaxCapacity] = useState(shelterConstraints?.max_capacity_servings ?? 50);
  const [operatingHours, setOperatingHours] = useState(shelterConstraints?.operating_hours || '08:00 - 20:00');
  const [isSaving, setIsSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(null);
  const [selectedBatchId, setSelectedBatchId] = useState(null);

  useEffect(() => {
    if (shelterConstraints) {
      setHalalOnly(shelterConstraints.requires_halal ?? true);
      setVegetarian(shelterConstraints.requires_vegetarian ?? false);
      setMaxCapacity(shelterConstraints.max_capacity_servings ?? 50);
      if (shelterConstraints.operating_hours) {
        setOperatingHours(shelterConstraints.operating_hours);
      }
    }
  }, [shelterConstraints]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (onUpdatePreferences) {
        await onUpdatePreferences({
          beneficiary_id: beneficiaryUser.id,
          requires_halal: halalOnly,
          requires_vegetarian: vegetarian,
          max_capacity_servings: maxCapacity,
          operating_hours: operatingHours
        });
      }
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setSavedToast({
        time: timeStr,
        summary: `${halalOnly ? 'Halal Only' : 'Any Halal/Non-Halal'} • ${vegetarian ? 'Vegetarian Only' : 'Non-Veg OK'} • Max ${maxCapacity} servings • ${operatingHours}`
      });
    } finally {
      setIsSaving(false);
    }
  };

  const activeBatches = Array.isArray(claimedBatches) ? claimedBatches : [];
  const selectedBatch =
    activeBatches.find(b => b.id === selectedBatchId) ||
    activeBatches.find(b => b.status === 'Matched') ||
    activeBatches[0] ||
    null;

  const activeMatchPin = selectedBatch?.verification_pin ? String(selectedBatch.verification_pin) : null;

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif" }}>
      {/* 1. Header Banner */}
      <div
        style={{
          backgroundImage: `url("${beneficiaryBg}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center right',
          backgroundRepeat: 'no-repeat',
          borderRadius: '20px',
          height: '210px',
          padding: '28px 36px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
          marginBottom: '14px',
          boxSizing: 'border-box'
        }}
      >
        <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#8D0E17', letterSpacing: '0.01em' }}>
          Shelter Beneficiary Portal
        </div>
        <h1
          style={{
            fontSize: '34px',
            fontWeight: 800,
            color: '#8D0E17',
            margin: '4px 0 6px 0',
            lineHeight: 1.15
          }}
        >
          {shelterConstraints?.organization_name ||
           shelterConstraints?.user_profiles?.organization_name ||
           (beneficiaryUser?.organization_name && beneficiaryUser.organization_name !== beneficiaryUser.name ? beneficiaryUser.organization_name : null) ||
           beneficiaryUser?.organization_name ||
           'Panti Asuhan An-Nur'}
        </h1>
        <div style={{ fontSize: '14px', fontWeight: 700, color: '#3C0000' }}>
          Administrator: {beneficiaryUser?.name || 'Bapak Suryo'}
        </div>
      </div>

      {/* 2. Two Metric Badges */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '14px',
          marginBottom: '16px'
        }}
      >
        <div
          style={{
            backgroundColor: '#FF7700',
            borderRadius: '12px',
            padding: '12px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 12px rgba(255, 119, 0, 0.3)'
          }}
        >
          <span style={{ fontSize: '36px', fontWeight: 800, color: '#FFFFFF', lineHeight: 1 }}>
            {activeBatches.length}
          </span>
          <span style={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF' }}>
            Matched Batches
          </span>
        </div>

        <div
          style={{
            backgroundColor: '#FF7700',
            borderRadius: '12px',
            padding: '12px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 12px rgba(255, 119, 0, 0.3)'
          }}
        >
          <span style={{ fontSize: '36px', fontWeight: 800, color: '#FFFFFF', lineHeight: 1 }}>
            {maxCapacity}
          </span>
          <span style={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF' }}>
            Max Capacity
          </span>
        </div>
      </div>

      {/* Main 2-Column Working Area */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.25fr)', gap: '20px', marginBottom: '40px' }}>
        
        {/* Left: Preferences & Constraints */}
        <div style={{ backgroundColor: '#FFFBC6', borderRadius: '20px', padding: '24px 28px', boxShadow: '0 8px 24px rgba(0,0,0,0.3)', color: '#3C0000' }}>
          <div style={{ marginBottom: '16px', borderBottom: '1.5px solid #EADFAD', paddingBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#8D0E17', margin: 0 }}>Intake Rules &amp; Constraints</h2>
              <p style={{ fontSize: '12px', color: '#757575', margin: '3px 0 0 0' }}>Saved to beneficiary_constraints for LangGraph dietary &amp; capacity matching</p>
            </div>
            {savedToast && (
              <span style={{ padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, backgroundColor: '#DCFCE7', color: '#15803D' }}>
                Saved {savedToast.time}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ fontSize: '13.5px', color: 'var(--text-primary)', display: 'block' }}>Halal Requirement</strong>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Restrict claiming strictly to certified halal items</span>
              </div>
              <button
                type="button"
                onClick={() => { setHalalOnly(!halalOnly); setSavedToast(null); }}
                style={{
                  width: '40px',
                  height: '22px',
                  borderRadius: '11px',
                  backgroundColor: halalOnly ? 'var(--brand-primary)' : 'var(--border-strong)',
                  position: 'relative',
                  padding: '2px',
                  cursor: 'pointer'
                }}
              >
                <div style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  backgroundColor: '#FFFFFF',
                  transform: halalOnly ? 'translateX(18px)' : 'translateX(0)',
                  transition: 'transform 0.15s ease'
                }} />
              </button>
            </div>

            <div style={{ height: '1px', backgroundColor: 'var(--border-subtle)' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ fontSize: '13.5px', color: 'var(--text-primary)', display: 'block' }}>Vegetarian Only</strong>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Exclude meat, seafood, and poultry</span>
              </div>
              <button
                type="button"
                onClick={() => { setVegetarian(!vegetarian); setSavedToast(null); }}
                style={{
                  width: '40px',
                  height: '22px',
                  borderRadius: '11px',
                  backgroundColor: vegetarian ? 'var(--brand-primary)' : 'var(--border-strong)',
                  position: 'relative',
                  padding: '2px',
                  cursor: 'pointer'
                }}
              >
                <div style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  backgroundColor: '#FFFFFF',
                  transform: vegetarian ? 'translateX(18px)' : 'translateX(0)',
                  transition: 'transform 0.15s ease'
                }} />
              </button>
            </div>

            <div style={{ height: '1px', backgroundColor: 'var(--border-subtle)' }} />

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <div>
                  <strong style={{ fontSize: '13.5px', color: 'var(--text-primary)', display: 'block' }}>Intake Limit</strong>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Maximum portions shelter can safely store</span>
                </div>
                <span className="num" style={{ fontSize: '13px', fontWeight: 700, color: 'var(--brand-primary)' }}>
                  {maxCapacity} servings
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="150"
                step="5"
                value={maxCapacity}
                onChange={e => { setMaxCapacity(parseInt(e.target.value, 10)); setSavedToast(null); }}
                style={{ width: '100%', accentColor: 'var(--brand-primary)', cursor: 'pointer' }}
              />
            </div>

            <div style={{ height: '1px', backgroundColor: 'var(--border-subtle)' }} />

            <div>
              <label className="form-label">Receiving Window</label>
              <input
                type="text"
                className="form-control"
                value={operatingHours}
                onChange={e => { setOperatingHours(e.target.value); setSavedToast(null); }}
                placeholder="08:00 - 20:00"
              />
            </div>

            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="btn btn-primary"
              style={{ width: '100%', padding: '10px', fontSize: '13px', marginTop: '4px' }}
            >
              {isSaving ? 'Saving Rules...' : 'Save Rules'}
            </button>

            {savedToast && (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--brand-forest-soft)',
                  border: '1px solid var(--brand-forest-line)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px'
                }}
              >
                <ShieldCheck style={{ width: '16px', height: '16px', color: 'var(--brand-forest)', flexShrink: 0, marginTop: '2px' }} />
                <div style={{ fontSize: '12px', color: 'var(--brand-forest)' }}>
                  <strong style={{ display: 'block' }}>Intake Rules Saved &amp; Active ({savedToast.time})</strong>
                  <span style={{ color: 'var(--text-secondary)' }}>{savedToast.summary}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Incoming Food Batches (with Source Hotel) + Unique Per-Match QR/PIN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="panel">
            <div style={{ marginBottom: '16px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
              <h2 className="section-title">Incoming Food Allocations</h2>
              <p className="section-desc">Click a matched batch below to view its unique handover QR &amp; PIN</p>
            </div>

            {activeBatches.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {activeBatches.map((batch, i) => {
                  const isSelected = selectedBatch?.id === batch.id;
                  return (
                    <div
                      key={batch.id || i}
                      onClick={() => setSelectedBatchId(batch.id)}
                      style={{
                        backgroundColor: isSelected ? 'var(--brand-forest-soft)' : 'var(--surface-subtle)',
                        border: isSelected ? '1.5px solid var(--brand-forest)' : '1px solid var(--border-subtle)',
                        borderLeft: '4px solid var(--brand-forest)',
                        borderRadius: '8px',
                        padding: '14px 16px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                        flexWrap: 'wrap',
                        cursor: 'pointer'
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: '14.5px', color: 'var(--text-primary)', display: 'block', marginBottom: '3px' }}>
                          {batch.food_title}
                        </strong>
                        <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Building2 style={{ width: '12px', height: '12px', color: 'var(--brand-primary)' }} />
                            From: <strong>{batch.hotel_name || 'Hotel Donor'}</strong>
                          </span>
                          {batch.hotel_address && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: 'var(--text-muted)' }}>
                              <MapPin style={{ width: '11px', height: '11px' }} />
                              {batch.hotel_address}
                            </span>
                          )}
                        </div>
                        <span className="num" style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginTop: '3px' }}>
                          {batch.weight_kg} kg ({batch.portion_count} portions) &bull; Match PIN: <strong>{batch.verification_pin || 'Pending'}</strong>
                        </span>
                      </div>

                      <span className="status-pill status-pill-matched">
                        {batch.status || 'Matched'}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px', backgroundColor: 'var(--surface-subtle)', border: '1px solid var(--border-subtle)', borderRadius: '8px' }}>
                No matched batches yet. Once a hotel batch matches your rules, it will appear here with its source hotel and unique PIN.
              </div>
            )}
          </div>

          {/* Per-Match Handover Verification */}
          <div className="panel">
            <div style={{ marginBottom: '14px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
              <h2 className="section-title">Match-Specific Handover Verification</h2>
              <p className="section-desc">
                {selectedBatch
                  ? `Unique code generated specifically for "${selectedBatch.food_title}" from ${selectedBatch.hotel_name || 'Hotel'}`
                  : 'Waiting for an active matched batch to generate a handover code'}
              </p>
            </div>

            {selectedBatch && activeMatchPin ? (
              <div style={{ display: 'flex', gap: '24px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div>
                  <DynamicQrCode key={`${selectedBatch.id}-${activeMatchPin}`} value={`REPLATE-${activeMatchPin}`} size={110} />
                </div>

                <div style={{ flex: 1, minWidth: '180px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                    Match PIN for Batch #{String(selectedBatch.id).slice(0, 8)}
                  </span>

                  <div style={{ display: 'flex', gap: '6px', marginBottom: '14px' }}>
                    {activeMatchPin.split('').map((digit, idx) => (
                      <div
                        key={idx}
                        className="num"
                        style={{
                          width: '34px',
                          height: '40px',
                          borderRadius: '4px',
                          backgroundColor: 'var(--surface-subtle)',
                          border: '1px solid var(--border-strong)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '18px',
                          fontWeight: 700,
                          color: 'var(--text-primary)'
                        }}
                      >
                        {digit}
                      </div>
                    ))}
                  </div>

                  {selectedBatch.status === 'Delivered' ? (
                    <span className="status-pill status-pill-matched">Handover Completed</span>
                  ) : (
                    <button
                      onClick={() => onVerifyHandover && onVerifyHandover(selectedBatch)}
                      className="btn btn-forest"
                      style={{ padding: '8px 14px', fontSize: '12.5px' }}
                    >
                      <CheckCircle2 style={{ width: '14px', height: '14px' }} />
                      <span>Confirm Handover Received</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', padding: '12px 0' }}>
                No active handover code. Each matched delivery receives its own unique 4-digit PIN.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}