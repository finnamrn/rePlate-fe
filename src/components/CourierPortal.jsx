import React, { useState } from 'react';
import { ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';
import InteractiveMap from './InteractiveMap';
import confetti from 'canvas-confetti';

export default function CourierPortal({ 
  dispatch, 
  onCompleteDelivery 
}) {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [swipeProgress, setSwipeProgress] = useState(0);
  const isDelivered = dispatch?.delivery_status === 'Delivered';

  const handleVerifyPin = (e) => {
    e.preventDefault();
    if (pinInput.trim() === (dispatch?.qr_code_pin || '8492')) {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      setPinError(false);
      if (onCompleteDelivery) onCompleteDelivery(dispatch?.id);
    } else {
      setPinError(true);
    }
  };

  const handleDirectComplete = () => {
    confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    if (onCompleteDelivery) onCompleteDelivery(dispatch?.id);
  };

  const handleSwipeChange = (e) => {
    const val = parseInt(e.target.value, 10);
    setSwipeProgress(val);
    if (val >= 90) {
      setSwipeProgress(100);
      handleDirectComplete();
    }
  };

  return (
    <div>
      
      {/* Open Page Header */}
      <div className="page-header">
        <div>
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--brand-amber)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
            Logistics & Dynamic Routing
          </div>
          <h1 className="page-title">Active Dispatch Route</h1>
          <p className="page-subtitle">
            Courier: <strong>{dispatch?.courier_name}</strong> &bull; {dispatch?.vehicle} &bull; {dispatch?.courier_phone}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <div>
            <span className="num" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', display: 'block' }}>
              {dispatch?.distance_km} km
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Trip Distance</span>
          </div>
          <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border-subtle)' }} />
          <div>
            <span className="num" style={{ fontSize: '20px', fontWeight: 700, color: isDelivered ? 'var(--brand-forest)' : 'var(--brand-primary)', display: 'block' }}>
              {isDelivered ? 'Arrived' : `${dispatch?.eta_mins} min`}
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Estimated Arrival</span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: '32px', marginBottom: '40px' }}>
        
        {/* Left Column: Map & Waypoints */}
        <div>
          <div style={{ marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div>
              <h2 className="section-title">Telemetry & Street Route</h2>
              <p className="section-desc">Jakarta Central to South Corridor via Thamrin & Kuningan</p>
            </div>
            <span className={`status-pill ${isDelivered ? 'status-pill-neutral' : 'status-pill-matched'}`}>
              {isDelivered ? 'Completed' : 'En Route'}
            </span>
          </div>

          <InteractiveMap
            pickup={dispatch?.pickup}
            delivery={dispatch?.delivery}
            eta={dispatch?.eta_mins}
            distance={dispatch?.distance_km}
            isDelivered={isDelivered}
          />

          {/* Waypoints below map (clean typography, no heavy card border) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginTop: '18px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--brand-forest)' }} />
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Pickup
                </span>
              </div>
              <strong style={{ fontSize: '14px', color: 'var(--text-primary)', display: 'block' }}>{dispatch?.pickup?.name}</strong>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>{dispatch?.pickup?.address}</p>
              <p style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>{dispatch?.pickup?.contact}</p>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--brand-danger)' }} />
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Dropoff
                </span>
              </div>
              <strong style={{ fontSize: '14px', color: 'var(--text-primary)', display: 'block' }}>{dispatch?.delivery?.name}</strong>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>{dispatch?.delivery?.address}</p>
              <p style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>{dispatch?.delivery?.contact}</p>
            </div>
          </div>
        </div>

        {/* Right Column: Manifest & Verification */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Manifest */}
          <div className="panel">
            <div style={{ marginBottom: '14px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
              <h2 className="section-title">Consignment Details</h2>
              <p className="section-desc">Food safety and batch specifications</p>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <strong style={{ fontSize: '15px', color: 'var(--text-primary)', display: 'block' }}>
                {dispatch?.food_item}
              </strong>
              <span className="num" style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px', display: 'block' }}>
                Weight: <strong>{dispatch?.weight_kg} kg</strong>
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', backgroundColor: 'var(--brand-forest-soft)', borderRadius: '6px', border: '1px solid var(--brand-forest-line)' }}>
              <ShieldCheck style={{ width: '16px', height: '16px', color: 'var(--brand-forest)', flexShrink: 0 }} />
              <span style={{ fontSize: '12px', color: 'var(--brand-forest)' }}>
                Food safety verified: strictly under 4-hour shelf-life limit
              </span>
            </div>
          </div>

          {/* Handover Completion Panel */}
          <div className="panel">
            <div style={{ marginBottom: '16px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
              <h2 className="section-title">Handover Confirmation</h2>
              <p className="section-desc">Swipe to complete or enter beneficiary PIN</p>
            </div>

            {isDelivered ? (
              <div style={{ padding: '16px', backgroundColor: 'var(--brand-forest-soft)', borderRadius: '6px', border: '1px solid var(--brand-forest-line)', textAlign: 'center' }}>
                <CheckCircle2 style={{ width: '24px', height: '24px', color: 'var(--brand-forest)', margin: '0 auto 6px' }} />
                <strong style={{ fontSize: '14.5px', color: 'var(--brand-forest)', display: 'block' }}>
                  Trip Finalized
                </strong>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Verified with PIN {dispatch?.qr_code_pin || '8492'}. Impact records updated.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                
                {/* Swipe to Complete Slider */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      Swipe to finalize trip
                    </span>
                    <span className="num" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {swipeProgress}%
                    </span>
                  </div>

                  <div className="swipe-track">
                    <div className="swipe-fill" style={{ width: `${swipeProgress}%` }} />
                    <span className="swipe-label">Swipe to Complete &rarr;</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={swipeProgress}
                      onChange={handleSwipeChange}
                      aria-label="Swipe to complete trip"
                      style={{
                        position: 'absolute',
                        inset: 0,
                        opacity: 0,
                        cursor: 'ew-resize',
                        zIndex: 3,
                        width: '100%',
                        height: '100%'
                      }}
                    />
                    <div 
                      className="swipe-thumb"
                      style={{ left: `calc(${swipeProgress * 0.86}% + 4px)` }}
                    >
                      <ArrowRight style={{ width: '15px', height: '15px' }} />
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-subtle)' }} />
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Or enter PIN
                  </span>
                  <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-subtle)' }} />
                </div>

                {/* 4-digit PIN fallback */}
                <form onSubmit={handleVerifyPin} style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    maxLength={4}
                    placeholder="4-digit PIN (8492)"
                    className="form-control num"
                    value={pinInput}
                    onChange={e => setPinInput(e.target.value)}
                    style={{ letterSpacing: '0.15em', fontWeight: 700, textAlign: 'center', fontSize: '14px' }}
                  />
                  <button type="submit" className="btn btn-primary" style={{ flexShrink: 0 }}>
                    Verify
                  </button>
                </form>

                {pinError && (
                  <span style={{ fontSize: '12px', color: 'var(--brand-danger)' }}>
                    Incorrect PIN. Expected {dispatch?.qr_code_pin || '8492'}.
                  </span>
                )}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
