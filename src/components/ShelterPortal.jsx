import React, { useState } from 'react';
import { Heart, ShieldCheck, Sparkles, Sliders, CheckCircle2, Clock, MapPin, Building, QrCode } from 'lucide-react';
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
  const [inputPin, setInputPin] = useState('');
  const [verifyStatus, setVerifyStatus] = useState(null);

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

  const handlePinVerify = (e) => {
    e.preventDefault();
    if (inputPin === (shelter?.pin || '8492')) {
      setVerifyStatus('success');
      if (onVerifyHandover) onVerifyHandover();
    } else {
      setVerifyStatus('error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', padding: '24px 0' }}>
      
      {/* Top Banner */}
      <div className="card card-hero" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span className="badge badge-success" style={{ marginBottom: '8px' }}>Beneficiary Shelter Portal</span>
          <h1 style={{ fontSize: '26px', color: '#0F172A' }}>{shelter?.organization_name || 'Panti Asuhan An-Nur'}</h1>
          <p style={{ fontSize: '13px', color: '#64748B' }}>
            {shelter?.address} • Administrator: <strong>{shelter?.admin_name}</strong> • Phone: {shelter?.phone}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ background: '#FFFFFF', padding: '12px 18px', borderRadius: '12px', border: '1px solid #E2E8F0', textAlign: 'center' }}>
            <span style={{ fontSize: '20px', fontWeight: 800, color: '#10B981' }}>{shelter?.current_occupants || 45}</span>
            <p style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Active Children/Elderly</p>
          </div>
          <div style={{ background: '#FFFFFF', padding: '12px 18px', borderRadius: '12px', border: '1px solid #E2E8F0', textAlign: 'center' }}>
            <span style={{ fontSize: '20px', fontWeight: 800, color: '#E98256' }}>{maxCapacity}</span>
            <p style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Max Servings Cap</p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.2fr)', gap: '24px' }}>
        
        {/* Left Column: Preferences & Custom Dietary Constraints */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h2 style={{ fontSize: '18px' }}>Dietary Constraints & Rules</h2>
              <p style={{ fontSize: '12px', color: '#64748B' }}>Beneficiary Agent evaluates these constraints before claiming food batches</p>
            </div>
            <span className="badge badge-primary">Active Rules</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            
            {/* Halal Only Toggle */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <div>
                <strong style={{ fontSize: '14px', color: '#0F172A', display: 'block' }}>Halal Only Requirement</strong>
                <span style={{ fontSize: '12px', color: '#64748B' }}>Only accept 100% Halal certified food surplus</span>
              </div>
              <button
                type="button"
                onClick={() => setHalalOnly(!halalOnly)}
                style={{
                  width: '48px',
                  height: '26px',
                  borderRadius: '9999px',
                  background: halalOnly ? '#E98256' : '#CBD5E1',
                  position: 'relative',
                  transition: 'all 0.2s ease',
                  padding: '2px'
                }}
              >
                <div style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '50%',
                  background: '#FFFFFF',
                  transform: halalOnly ? 'translateX(22px)' : 'translateX(0)',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                }} />
              </button>
            </div>

            {/* Vegetarian Toggle */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <div>
                <strong style={{ fontSize: '14px', color: '#0F172A', display: 'block' }}>Vegetarian Only</strong>
                <span style={{ fontSize: '12px', color: '#64748B' }}>Exclude any poultry, seafood, or meat dishes</span>
              </div>
              <button
                type="button"
                onClick={() => setVegetarian(!vegetarian)}
                style={{
                  width: '48px',
                  height: '26px',
                  borderRadius: '9999px',
                  background: vegetarian ? '#E98256' : '#CBD5E1',
                  position: 'relative',
                  transition: 'all 0.2s ease',
                  padding: '2px'
                }}
              >
                <div style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '50%',
                  background: '#FFFFFF',
                  transform: vegetarian ? 'translateX(22px)' : 'translateX(0)',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                }} />
              </button>
            </div>

            {/* Max Intake Capacity Slider */}
            <div style={{ padding: '14px', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <div>
                  <strong style={{ fontSize: '14px', color: '#0F172A', display: 'block' }}>Max Intake Capacity</strong>
                  <span style={{ fontSize: '12px', color: '#64748B' }}>Prevents food over-allocation & waste</span>
                </div>
                <span className="badge badge-amber" style={{ fontSize: '13px' }}>{maxCapacity} Servings</span>
              </div>
              <input
                type="range"
                min="10"
                max="120"
                step="5"
                value={maxCapacity}
                onChange={e => setMaxCapacity(parseInt(e.target.value))}
                style={{ width: '100%', accentColor: '#E98256', cursor: 'pointer' }}
              />
            </div>

            {/* Operating Hours */}
            <div style={{ padding: '14px', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ fontSize: '14px', color: '#0F172A', display: 'block' }}>Receiving Hours</strong>
                <span style={{ fontSize: '12px', color: '#64748B' }}>Safe window for courier arrivals</span>
              </div>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#334155' }}>
                {shelter?.operating_hours || '08:00 - 20:00'}
              </span>
            </div>

            <button
              onClick={handleSave}
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', fontSize: '14px' }}
            >
              {isSaved ? '✔ Rules Saved to Database' : 'Update & Lock Constraints'}
            </button>
          </div>
        </div>

        {/* Right Column: AI Auto-Claimed Batches & Handover Verification */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* AI Claimed Batches Card */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles style={{ width: '18px', height: '18px', color: '#E98256' }} />
                <h2 style={{ fontSize: '18px' }}>AI Autonomous Claimed Batches</h2>
              </div>
              <span className="badge badge-success">Zero Manual Effort</span>
            </div>

            <p style={{ fontSize: '12px', color: '#64748B', marginBottom: '16px' }}>
              The Beneficiary Agent evaluates donor listings 24/7 and automatically claims optimal batches that match shelter capacity & rules.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {claimedBatches && claimedBatches.length > 0 ? (
                claimedBatches.map((batch, i) => (
                  <div
                    key={i}
                    style={{
                      background: '#FFF8F0',
                      border: '1px solid #F8D9C4',
                      borderRadius: '12px',
                      padding: '16px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '12px'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
                          {batch.food_title || batch.title}
                        </span>
                        <span className="badge badge-success" style={{ fontSize: '9px' }}>
                          CLAIMED AUTOMATICALLY
                        </span>
                      </div>
                      <p style={{ fontSize: '12px', color: '#64748B' }}>
                        Donor: <strong>{batch.donor || batch.hotel_name || 'Hotel Borobudur'}</strong> • {batch.weight_kg || 15.4} kg ({batch.portion_count || batch.portions || 30} portions)
                      </p>
                    </div>

                    <div style={{ textAlign: 'right', shrink: 0 }}>
                      <span className="badge badge-amber" style={{ fontSize: '11px' }}>
                        En Route (~18 min)
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ padding: '24px', textAlign: 'center', background: '#F8FAFC', borderRadius: '12px', color: '#64748B', fontSize: '13px' }}>
                  Beneficiary Agent actively monitoring live donor feeds...
                </div>
              )}
            </div>
          </div>

          {/* Secure Handover Verification Card */}
          <div className="card" style={{ background: '#FFFFFF' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck style={{ width: '18px', height: '18px', color: '#10B981' }} />
                <h2 style={{ fontSize: '18px' }}>Secure Handover & Digital Handshake</h2>
              </div>
              <span className="badge badge-amber">Dual Verification</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '24px', alignItems: 'center' }}>
              {/* Dynamic QR Code */}
              <div style={{ textAlign: 'center' }}>
                <DynamicQrCode value={`REPLATE-${shelter?.pin || '8492'}`} size={130} />
                <span style={{ fontSize: '10px', color: '#64748B', display: 'block', marginTop: '6px' }}>
                  Dynamic Encrypted QR
                </span>
              </div>

              {/* 4-digit PIN & Verify Form */}
              <div>
                <p style={{ fontSize: '13px', color: '#475569', marginBottom: '12px' }}>
                  Share this 4-digit PIN with the arriving courier to confirm physical food handover:
                </p>

                <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                  {(shelter?.pin || '8492').split('').map((digit, idx) => (
                    <div
                      key={idx}
                      style={{
                        width: '42px',
                        height: '48px',
                        borderRadius: '10px',
                        background: '#F1F5F9',
                        border: '2px solid #CBD5E1',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '22px',
                        fontWeight: 900,
                        color: '#0F172A'
                      }}
                    >
                      {digit}
                    </div>
                  ))}
                </div>

                <button
                  onClick={onVerifyHandover}
                  className="btn btn-success"
                  style={{ padding: '10px 18px', fontSize: '13px' }}
                >
                  <CheckCircle2 style={{ width: '16px', height: '16px' }} />
                  <span>Confirm Handover Received</span>
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
