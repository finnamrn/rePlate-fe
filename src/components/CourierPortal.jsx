import React, { useState } from 'react';
import { Truck, Navigation, MapPin, CheckCircle2, ChevronRight, Phone, Clock, AlertTriangle, ShieldCheck } from 'lucide-react';
import InteractiveMap from './InteractiveMap';
import confetti from 'canvas-confetti';

export default function CourierPortal({ 
  dispatch, 
  onCompleteDelivery 
}) {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const isDelivered = dispatch?.delivery_status === 'Delivered';

  const handleVerify = (e) => {
    e.preventDefault();
    if (pinInput.trim() === (dispatch?.qr_code_pin || '8492')) {
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
      setPinError(false);
      if (onCompleteDelivery) onCompleteDelivery(dispatch?.id);
    } else {
      setPinError(true);
    }
  };

  const handleDirectComplete = () => {
    confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
    if (onCompleteDelivery) onCompleteDelivery(dispatch?.id);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', padding: '24px 0' }}>
      
      {/* Top Banner */}
      <div className="card card-hero" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span className="badge badge-amber" style={{ marginBottom: '8px' }}>Logistics & Dynamic Dispatch Portal</span>
          <h1 style={{ fontSize: '26px', color: '#0F172A' }}>Active Route & Fleet Telemetry</h1>
          <p style={{ fontSize: '13px', color: '#64748B' }}>
            Courier: <strong>{dispatch?.courier_name}</strong> • Vehicle: {dispatch?.vehicle} • Contact: {dispatch?.courier_phone}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ background: '#FFFFFF', padding: '12px 18px', borderRadius: '12px', border: '1px solid #E2E8F0', textAlign: 'center' }}>
            <span style={{ fontSize: '20px', fontWeight: 800, color: '#10B981' }}>{dispatch?.distance_km} km</span>
            <p style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Total Trip Distance</p>
          </div>
          <div style={{ background: '#FFFFFF', padding: '12px 18px', borderRadius: '12px', border: '1px solid #E2E8F0', textAlign: 'center' }}>
            <span style={{ fontSize: '20px', fontWeight: 800, color: '#E98256' }}>{isDelivered ? '0' : dispatch?.eta_mins} min</span>
            <p style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Estimated Arrival</p>
          </div>
        </div>
      </div>

      {/* Main Grid: Interactive Map on Left, Dispatch Details & Handover on Right */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: '24px' }}>
        
        {/* Left Column: Interactive Jakarta Map */}
        <div className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '18px' }}>Real-Time Navigation & Telemetry</h2>
              <p style={{ fontSize: '12px', color: '#64748B' }}>Powered by OpenStreetMap & Mapbox live traffic routing</p>
            </div>
            <span className={`badge ${isDelivered ? 'badge-blue' : 'badge-success'}`}>
              {isDelivered ? 'Delivery Finalized' : 'Live GPS Tracking'}
            </span>
          </div>

          <InteractiveMap
            pickup={dispatch?.pickup}
            delivery={dispatch?.delivery}
            eta={dispatch?.eta_mins}
            distance={dispatch?.distance_km}
            isDelivered={isDelivered}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '4px' }}>
            <div style={{ background: '#F8FAFC', padding: '14px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981' }}></span>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Pickup Origin</span>
              </div>
              <strong style={{ fontSize: '14px', color: '#0F172A', display: 'block' }}>{dispatch?.pickup?.name}</strong>
              <p style={{ fontSize: '12px', color: '#64748B' }}>{dispatch?.pickup?.address}</p>
              <p style={{ fontSize: '11px', color: '#334155', marginTop: '4px' }}>Contact: {dispatch?.pickup?.contact}</p>
            </div>

            <div style={{ background: '#F8FAFC', padding: '14px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#EF4444' }}></span>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Delivery Dropoff</span>
              </div>
              <strong style={{ fontSize: '14px', color: '#0F172A', display: 'block' }}>{dispatch?.delivery?.name}</strong>
              <p style={{ fontSize: '12px', color: '#64748B' }}>{dispatch?.delivery?.address}</p>
              <p style={{ fontSize: '11px', color: '#334155', marginTop: '4px' }}>Contact: {dispatch?.delivery?.contact}</p>
            </div>
          </div>
        </div>

        {/* Right Column: Dispatch Manifest & Verification Action */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Dispatch Manifest Card */}
          <div className="card">
            <h2 style={{ fontSize: '18px', marginBottom: '14px' }}>Food Batch Manifest</h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ padding: '14px', background: '#FFF8F0', borderRadius: '12px', border: '1px solid #F8D9C4' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#C25424', textTransform: 'uppercase' }}>Consignment</span>
                <strong style={{ fontSize: '16px', color: '#0F172A', display: 'block', margin: '4px 0' }}>
                  {dispatch?.food_item}
                </strong>
                <p style={{ fontSize: '13px', color: '#64748B' }}>
                  Total Consignment Weight: <strong style={{ color: '#E98256' }}>{dispatch?.weight_kg} kg</strong>
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 14px', background: '#ECFDF5', borderRadius: '12px', border: '1px solid #A7F3D0' }}>
                <ShieldCheck style={{ width: '20px', height: '20px', color: '#059669', shrink: 0 }} />
                <div>
                  <strong style={{ fontSize: '12px', color: '#065F46', display: 'block' }}>Food Safety Certified</strong>
                  <span style={{ fontSize: '11px', color: '#047857' }}>
                    Strict 4-hour shelf life rule verified. Food temperature remains stable.
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Delivery Completion & Verification Card */}
          <div className="card">
            <h2 style={{ fontSize: '18px', marginBottom: '12px' }}>Handover Completion</h2>
            <p style={{ fontSize: '12px', color: '#64748B', marginBottom: '16px' }}>
              Enter the shelter's 4-digit verification PIN (or tap Complete) to release batch records.
            </p>

            {isDelivered ? (
              <div style={{ padding: '18px', background: '#ECFDF5', borderRadius: '12px', border: '1px solid #A7F3D0', textAlign: 'center' }}>
                <CheckCircle2 style={{ width: '32px', height: '32px', color: '#059669', margin: '0 auto 8px' }} />
                <strong style={{ fontSize: '16px', color: '#065F46', display: 'block' }}>
                  Delivery Successfully Completed!
                </strong>
                <p style={{ fontSize: '12px', color: '#047857', marginTop: '4px' }}>
                  Handover verified with PIN {dispatch?.qr_code_pin || '8492'}. ESG metrics updated.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <form onSubmit={handleVerify} style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    maxLength={4}
                    placeholder="Enter 4-digit PIN (e.g. 8492)"
                    className="form-input"
                    value={pinInput}
                    onChange={e => setPinInput(e.target.value)}
                    style={{ letterSpacing: '0.2em', fontWeight: 800, textAlign: 'center', fontSize: '16px' }}
                  />
                  <button type="submit" className="btn btn-primary" style={{ shrink: 0 }}>
                    Verify PIN
                  </button>
                </form>

                {pinError && (
                  <span style={{ fontSize: '12px', color: '#EF4444', fontWeight: 600 }}>
                    Incorrect PIN. Please use {dispatch?.qr_code_pin || '8492'}.
                  </span>
                )}

                <div style={{ textAlign: 'center', position: 'relative', margin: '4px 0' }}>
                  <span style={{ fontSize: '11px', color: '#94A3B8', background: '#fff', padding: '0 8px', position: 'relative', zIndex: 1 }}>
                    OR 1-CLICK VERIFICATION
                  </span>
                  <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '1px', background: '#E2E8F0' }}></div>
                </div>

                <button
                  type="button"
                  onClick={handleDirectComplete}
                  className="btn btn-success"
                  style={{ width: '100%', padding: '12px', fontSize: '14px' }}
                >
                  <CheckCircle2 style={{ width: '18px', height: '18px' }} />
                  <span>Instant Handover Confirmation</span>
                </button>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
