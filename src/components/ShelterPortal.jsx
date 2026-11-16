import React, { useState, useEffect } from 'react';
import { CheckCircle2, RefreshCw } from 'lucide-react';
import DynamicQrCode from './DynamicQrCode';

export default function ShelterPortal({ 
  beneficiaryUser,
  shelterConstraints, 
  claimedBatches, 
  onUpdatePreferences, 
  onVerifyHandover,
  onRegeneratePin
}) {
  const [halalOnly, setHalalOnly] = useState(shelterConstraints?.requires_halal ?? true);
  const [vegetarian, setVegetarian] = useState(shelterConstraints?.requires_vegetarian ?? false);
  const [maxCapacity, setMaxCapacity] = useState(shelterConstraints?.max_capacity_servings ?? 50);
  const [operatingHours, setOperatingHours] = useState(shelterConstraints?.operating_hours || '08:00 - 20:00');
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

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
    if (onUpdatePreferences) {
      await onUpdatePreferences({
        beneficiary_id: beneficiaryUser.id,
        requires_halal: halalOnly,
        requires_vegetarian: vegetarian,
        max_capacity_servings: maxCapacity,
        operating_hours: operatingHours
      });
    }
    setIsSaving(false);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleConfirmVerification = () => {
    setIsVerified(true);
    if (onVerifyHandover) onVerifyHandover();
    setTimeout(() => setIsVerified(false), 2500);
  };

  const pinCode = String(shelterConstraints?.pin || '8492');

  return (
    <div>
      {/* Open Page Header */}
      <div className="page-header">
        <div>
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--brand-forest)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
            Shelter Beneficiary Portal
          </div>
          <h1 className="page-title">{beneficiaryUser.organization_name || beneficiaryUser.name}</h1>
          <p className="page-subtitle">
            {beneficiaryUser.address || 'Jakarta'} &bull; Administrator: <strong>{beneficiaryUser.name}</strong>
            {beneficiaryUser.phone ? ` • ${beneficiaryUser.phone}` : ''}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <div>
            <span className="num" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--brand-forest)', display: 'block' }}>
              {claimedBatches?.length || 0}
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Assigned Batches</span>
          </div>
          <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border-subtle)' }} />
          <div>
            <span className="num" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', display: 'block' }}>
              {maxCapacity}
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Max Capacity</span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Working Area */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.2fr)', gap: '32px', marginBottom: '40px' }}>
        
        {/* Left: Preferences & Constraints */}
        <div className="panel">
          <div style={{ marginBottom: '20px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
            <h2 className="section-title">Intake Rules & Constraints</h2>
            <p className="section-desc">Saved to beneficiary_constraints for LangGraph dietary & capacity matching</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ fontSize: '13.5px', color: 'var(--text-primary)', display: 'block' }}>Halal Requirement</strong>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Restrict claiming strictly to certified halal items</span>
              </div>
              <button
                type="button"
                onClick={() => setHalalOnly(!halalOnly)}
                aria-label="Toggle Halal Requirement"
                style={{
                  width: '40px',
                  height: '22px',
                  borderRadius: '11px',
                  backgroundColor: halalOnly ? 'var(--brand-primary)' : 'var(--border-strong)',
                  position: 'relative',
                  transition: 'background-color 0.15s ease',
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
                  transition: 'transform 0.15s ease',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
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
                onClick={() => setVegetarian(!vegetarian)}
                aria-label="Toggle Vegetarian Only"
                style={{
                  width: '40px',
                  height: '22px',
                  borderRadius: '11px',
                  backgroundColor: vegetarian ? 'var(--brand-primary)' : 'var(--border-strong)',
                  position: 'relative',
                  transition: 'background-color 0.15s ease',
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
                  transition: 'transform 0.15s ease',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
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
                onChange={e => setMaxCapacity(parseInt(e.target.value, 10))}
                aria-label="Adjust max intake limit"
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
                onChange={e => setOperatingHours(e.target.value)}
                placeholder="08:00 - 20:00"
              />
            </div>

            <button
              onClick={handleSave}
              disabled={isSaving}
              className="btn btn-secondary"
              style={{ width: '100%', padding: '9px', fontSize: '13px', marginTop: '6px' }}
            >
              {isSaving ? 'Saving...' : isSaved ? 'Rules Saved' : 'Save Rules'}
            </button>
          </div>
        </div>

        {/* Right: Active Allocations & Handover */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div>
            <div style={{ marginBottom: '14px' }}>
              <h2 className="section-title">Assigned Food Allocation</h2>
              <p className="section-desc">Batches matched to {beneficiaryUser.organization_name || beneficiaryUser.name}</p>
            </div>

            {claimedBatches && claimedBatches.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {claimedBatches.map((batch, i) => (
                  <div
                    key={batch.id || i}
                    style={{
                      backgroundColor: 'var(--surface)',
                      border: '1px solid var(--border-subtle)',
                      borderLeft: '3px solid var(--brand-forest)',
                      borderRadius: '8px',
                      padding: '16px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '12px',
                      flexWrap: 'wrap'
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: '14.5px', color: 'var(--text-primary)', display: 'block', marginBottom: '2px' }}>
                        {batch.food_title || batch.title}
                      </strong>
                      <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                        Donor: <strong>{batch.donor || batch.hotel_name || 'Hotel Donor'}</strong>
                        {batch.weight_kg ? ` • ${batch.weight_kg} kg` : ''}
                        {batch.portion_count ? ` (${batch.portion_count} portions)` : ''}
                      </p>
                    </div>

                    <span className="status-pill status-pill-matched">
                      {batch.status || 'Assigned'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px', backgroundColor: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: '8px' }}>
                No active incoming batch. Monitoring surplus listings...
              </div>
            )}
          </div>

          {/* Handover Verification */}
          <div className="panel">
            <div style={{ marginBottom: '14px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <div>
                <h2 className="section-title">Courier Handover Verification</h2>
                <p className="section-desc">Dynamic QR & PIN synced with active courier dispatch</p>
              </div>
              {onRegeneratePin && (
                <button
                  type="button"
                  onClick={onRegeneratePin}
                  className="btn btn-secondary"
                  style={{ padding: '5px 10px', fontSize: '11.5px', display: 'flex', alignItems: 'center', gap: '4px' }}
                  title="Generate new 4-digit PIN & QR"
                >
                  <RefreshCw style={{ width: '12px', height: '12px' }} />
                  <span>New PIN</span>
                </button>
              )}
            </div>

            <div style={{ display: 'flex', gap: '24px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div>
                <DynamicQrCode key={pinCode} value={`REPLATE-${pinCode}`} size={110} />
              </div>

              <div style={{ flex: 1, minWidth: '180px' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Verification PIN ({`REPLATE-${pinCode}`})
                </span>

                <div style={{ display: 'flex', gap: '6px', marginBottom: '14px' }}>
                  {pinCode.split('').map((digit, idx) => (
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

                <button
                  onClick={handleConfirmVerification}
                  className="btn btn-forest"
                  style={{ padding: '8px 14px', fontSize: '12.5px' }}
                >
                  <CheckCircle2 style={{ width: '14px', height: '14px' }} />
                  <span>{isVerified ? 'Handover Confirmed & PIN Rotated' : 'Confirm Handover Received'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}