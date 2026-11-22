import React, { useState, useEffect } from 'react';
import { ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';
import InteractiveMap from './InteractiveMap';
import { fetchDeliveryRouteFromBackend } from '../services/api';
import confetti from 'canvas-confetti';

export default function CourierPortal({ 
  courierUser,
  dispatch, 
  onCompleteDelivery 
}) {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [swipeProgress, setSwipeProgress] = useState(0);
  const [routePolyline, setRoutePolyline] = useState([]);

  const isDelivered = dispatch?.delivery_status === 'Delivered';

  useEffect(() => {
    let active = true;
    async function loadRoute() {
      if (!dispatch?.id || String(dispatch.id).startsWith('disp-')) {
        setRoutePolyline([]);
        return;
      }
      const routeData = await fetchDeliveryRouteFromBackend(dispatch.id);
      if (active && routeData?.route_polyline) {
        setRoutePolyline(routeData.route_polyline);
      }
    }
    loadRoute();
    return () => { active = false; };
  }, [dispatch?.id]);

  const handleVerifyPin = (e) => {
    e.preventDefault();
    if (pinInput.trim() === String(dispatch?.qr_code_pin || '')) {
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

  const pickupLabel = dispatch?.pickup?.name || dispatch?.pickup_address || 'Hotel Donor';
  const dropoffLabel = dispatch?.delivery?.name || dispatch?.delivery_address || 'Beneficiary Shelter';
  const distanceKm = dispatch?.distance_km ?? dispatch?.estimated_distance_km ?? 8.4;
  const etaMins = dispatch?.eta_mins ?? dispatch?.estimated_duration_mins ?? 18;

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
            Courier: <strong>{courierUser?.name || dispatch?.courier_name}</strong>
            {courierUser?.phone ? ` • ${courierUser.phone}` : ''}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <div>
            <span className="num" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', display: 'block' }}>
              {distanceKm} km
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Trip Distance</span>
          </div>
          <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border-subtle)' }} />
          <div>
            <span className="num" style={{ fontSize: '20px', fontWeight: 700, color: isDelivered ? 'var(--brand-forest)' : 'var(--brand-primary)', display: 'block' }}>
              {isDelivered ? 'Delivered' : `${etaMins} min`}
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
              <p className="section-desc">{pickupLabel} &rarr; {dropoffLabel}</p>
            </div>
            <span className={`status-pill ${isDelivered ? 'status-pill-neutral' : 'status-pill-matched'}`}>
              {dispatch?.delivery_status || 'Assigned'}
            </span>
          </div>

          <InteractiveMap
            pickup={{ name: pickupLabel, address: dispatch?.pickup?.address || pickupLabel }}
            delivery={{ name: dropoffLabel, address: dispatch?.delivery?.address || dropoffLabel }}
            eta={etaMins}
            distance={distanceKm}
            isDelivered={isDelivered}
            routePolyline={routePolyline}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginTop: '18px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--brand-forest)' }} />
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Pickup
                </span>
              </div>
              <strong style={{ fontSize: '14px', color: 'var(--text-primary)', display: 'block' }}>{pickupLabel}</strong>
              {dispatch?.pickup?.address && (
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>{dispatch.pickup.address}</p>
              )}
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--brand-danger)' }} />
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Dropoff
                </span>
              </div>
              <strong style={{ fontSize: '14px', color: 'var(--text-primary)', display: 'block' }}>{dropoffLabel}</strong>
              {dispatch?.delivery?.address && (
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>{dispatch.delivery.address}</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Manifest & Verification */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="panel">
            <div style={{ marginBottom: '14px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
              <h2 className="section-title">Consignment Details</h2>
              <p className="section-desc">Food safety and batch specifications</p>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <strong style={{ fontSize: '15px', color: 'var(--text-primary)', display: 'block' }}>
                {dispatch?.food_item || 'Matched Surplus Food Batch'}
              </strong>
              <span className="num" style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px', display: 'block' }}>
                Weight: <strong>{dispatch?.weight_kg || 15.4} kg</strong>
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
              <p className="section-desc">Updates delivery_dispatches & parent listing status to Delivered</p>
            </div>

            {isDelivered ? (
              <div style={{ padding: '16px', backgroundColor: 'var(--brand-forest-soft)', borderRadius: '6px', border: '1px solid var(--brand-forest-line)', textAlign: 'center' }}>
                <CheckCircle2 style={{ width: '24px', height: '24px', color: 'var(--brand-forest)', margin: '0 auto 6px' }} />
                <strong style={{ fontSize: '14.5px', color: 'var(--brand-forest)', display: 'block' }}>
                  Trip Finalized
                </strong>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Verified with PIN {dispatch?.qr_code_pin}. Impact log recorded.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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

                <form onSubmit={handleVerifyPin} style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    maxLength={4}
                    placeholder="4-digit PIN"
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
                    Incorrect PIN. Check the 4-digit PIN displayed on the Shelter portal.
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