import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import DynamicQrCode from './DynamicQrCode';

export default function ShelterPortal({ 
  shelter, 
  claimedBatches, 
  onUpdatePreferences, 
  onVerifyHandover 
}) {
  const [halalOnly, setHalalOnly] = useState(shelter?.requires_halal ?? true);
  const [vegetarian, setVegetarian] = useState(shelter?.requires_vegetarian ?? false);
  const [maxCapacity, setMaxCapacity] = useState(shelter?.max_capacity_servings ?? 50);
  const [isSaved, setIsSaved] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const handleSave = () => {
    setIsSaved(true);
    if (onUpdatePreferences) {
      onUpdatePreferences({
        requires_halal: halalOnly,
        requires_vegetarian: vegetarian,
        max_capacity_servings: maxCapacity
      });
    }
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleConfirmVerification = () => {
    setIsVerified(true);
    if (onVerifyHandover) onVerifyHandover();
    setTimeout(() => setIsVerified(false), 2500);
  };

  return (
    <div>
      
      {/* Open Page Header */}
      <div className="page-header">
        <div>
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--brand-forest)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
            Shelter Beneficiary Portal
          </div>
          <h1 className="page-title">{shelter?.organization_name || 'Panti Asuhan An-Nur'}</h1>
          <p className="page-subtitle">
            {shelter?.address} &bull; Administrator: <strong>{shelter?.admin_name}</strong> &bull; {shelter?.phone}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <div>
            <span className="num" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--brand-forest)', display: 'block' }}>
              {shelter?.current_occupants || 45}
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Occupants</span>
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
            <p className="section-desc">Beneficiary agent only matches surplus meeting these specifications</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Halal Toggle */}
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

            {/* Vegetarian Toggle */}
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

            {/* Capacity Slider */}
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
                max="120"
                step="5"
                value={maxCapacity}
                onChange={e => setMaxCapacity(parseInt(e.target.value))}
                aria-label="Adjust max intake limit"
                style={{ width: '100%', accentColor: 'var(--brand-primary)', cursor: 'pointer' }}
              />
            </div>

            <div style={{ height: '1px', backgroundColor: 'var(--border-subtle)' }} />

            {/* Hours */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ fontSize: '13.5px', color: 'var(--text-primary)', display: 'block' }}>Receiving Window</strong>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Designated hours for courier arrival</span>
              </div>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                {shelter?.operating_hours || '08:00 - 20:00'}
              </span>
            </div>

            <button
              onClick={handleSave}
              className="btn btn-secondary"
              style={{ width: '100%', padding: '9px', fontSize: '13px', marginTop: '6px' }}
            >
              {isSaved ? 'Rules Saved' : 'Save Rules'}
            </button>
          </div>
        </div>

        {/* Right: Active Allocations & Handover */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Claimed Batch */}
          <div>
            <div style={{ marginBottom: '14px' }}>
              <h2 className="section-title">Assigned Food Allocation</h2>
              <p className="section-desc">Batches matched automatically to shelter requirements</p>
            </div>

            {claimedBatches && claimedBatches.length > 0 ? (
              claimedBatches.map((batch, i) => (
                <div
                  key={i}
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
                      Donor: <strong>{batch.donor || batch.hotel_name || 'Hotel Borobudur'}</strong> &bull; <span className="num">{batch.weight_kg || 15.4} kg</span> ({batch.portion_count || batch.portions || 30} portions)
                    </p>
                  </div>

                  <span className="status-pill status-pill-matched">
                    En Route (~18 min)
                  </span>
                </div>
              ))
            ) : (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px', backgroundColor: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: '8px' }}>
                No active incoming batch. Monitoring surplus listings...
              </div>
            )}
          </div>

          {/* Handover Verification */}
          <div className="panel">
            <div style={{ marginBottom: '14px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
              <h2 className="section-title">Courier Handover Verification</h2>
              <p className="section-desc">Present code or share the 4-digit PIN to release the delivery</p>
            </div>

            <div style={{ display: 'flex', gap: '24px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div>
                <DynamicQrCode value={`REPLATE-${shelter?.pin || '8492'}`} size={110} />
              </div>

              <div style={{ flex: 1, minWidth: '180px' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Verification PIN
                </span>

                <div style={{ display: 'flex', gap: '6px', marginBottom: '14px' }}>
                  {(shelter?.pin || '8492').split('').map((digit, idx) => (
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
                  <span>{isVerified ? 'Handover Confirmed' : 'Confirm Handover Received'}</span>
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
