import React, { useState, useEffect } from 'react';
import { ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';
import InteractiveMap from './InteractiveMap';
import { fetchDeliveryRouteFromBackend } from '../services/api';
import confetti from 'canvas-confetti';
import courierBg from '../assets/courier bg.png';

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
    const expectedPin = String(dispatch?.verification_pin || dispatch?.qr_code_pin || '');
    if (expectedPin && pinInput.trim() === expectedPin) {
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
    <div style={{ fontFamily: "'Poppins', sans-serif" }}>
      {/* 1. Header Banner */}
      <div
        style={{
          backgroundImage: `url("${courierBg}")`,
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
          Logistics & Dynamic Routing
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
          Active Dispatch Route
        </h1>
        <div style={{ fontSize: '14px', fontWeight: 700, color: '#3C0000' }}>
          Courier: {courierUser?.name || dispatch?.courier_name || 'Budi Santoso'}
          {courierUser?.phone ? ` • ${courierUser.phone}` : ''}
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
            {distanceKm} km
          </span>
          <span style={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF' }}>
            Trip Distance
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
            {isDelivered ? 'Delivered' : `${etaMins} min`}
          </span>
          <span style={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF' }}>
            Estimated Arrival
          </span>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: '20px', marginBottom: '40px' }}>
        
        {/* Left Column: Map & Waypoints */}
        <div className="panel">
          <div style={{ marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div>
              <h2 className="section-title">Telemetry &amp; Street Route</h2>
              <p className="section-desc">{pickupLabel} &rarr; {dropoffLabel}</p>
            </div>
            <span className={`status-pill ${isDelivered ? 'status-pill-neutral' : 'status-pill-matched'}`}>
              {dispatch?.delivery_status || 'Assigned'}
            </span>
          </div>

          <InteractiveMap
            pickup={{
              name: pickupLabel,
              address: dispatch?.pickup?.address || pickupLabel,
              lat: dispatch?.pickup?.lat ?? dispatch?.pickup_lat ?? -6.1702,
              lng: dispatch?.pickup?.lng ?? dispatch?.pickup_lon ?? 106.8310
            }}
            delivery={{
              name: dropoffLabel,
              address: dispatch?.delivery?.address || dropoffLabel,
              lat: dispatch?.delivery?.lat ?? dispatch?.delivery_lat ?? -6.2889,
              lng: dispatch?.delivery?.lng ?? dispatch?.delivery_lon ?? 106.7963
            }}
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
                  Verified with PIN {dispatch?.verification_pin || dispatch?.qr_code_pin}. Impact log recorded.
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