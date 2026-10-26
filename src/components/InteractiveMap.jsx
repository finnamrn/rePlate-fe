import React, { useState, useEffect } from 'react';
import { Navigation, ShieldCheck, MapPin, CheckCircle2, RotateCcw, Play, Pause, Zap } from 'lucide-react';

export default function InteractiveMap({ 
  pickup = { name: 'Hotel Borobudur', address: 'Pasar Baru, Jakarta Pusat' },
  delivery = { name: 'Panti Asuhan An-Nur', address: 'Jl. Margonda / Cilandak, Jakarta Selatan' },
  eta = 18,
  distance = 8.4,
  isDelivered = false
}) {
  const [progress, setProgress] = useState(isDelivered ? 100 : 42);
  const [isPlaying, setIsPlaying] = useState(!isDelivered);

  useEffect(() => {
    if (isDelivered) {
      setProgress(100);
      setIsPlaying(false);
      return;
    }

    if (!isPlaying) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 98) {
          return 98;
        }
        return prev + 0.5;
      });
    }, 400);

    return () => clearInterval(interval);
  }, [isPlaying, isDelivered]);

  // Waypoints across Central & South Jakarta
  const waypoints = [
    { x: 140, y: 55, label: 'Pasar Baru' },
    { x: 220, y: 95, label: 'Monas / Gambir' },
    { x: 280, y: 150, label: 'Bundaran HI' },
    { x: 340, y: 210, label: 'Kuningan / Semanggi' },
    { x: 420, y: 260, label: 'Blok M / Cilandak' },
    { x: 500, y: 310, label: 'Panti Asuhan An-Nur' }
  ];

  const getPositionOnPath = (pct) => {
    const totalSegments = waypoints.length - 1;
    const scaled = (pct / 100) * totalSegments;
    const segIndex = Math.min(Math.floor(scaled), totalSegments - 1);
    const subPct = scaled - segIndex;

    const p0 = waypoints[segIndex];
    const p1 = waypoints[segIndex + 1];

    return {
      x: p0.x + (p1.x - p0.x) * subPct,
      y: p0.y + (p1.y - p0.y) * subPct
    };
  };

  const courierPos = getPositionOnPath(progress);
  const currentEta = Math.max(1, Math.round(eta * (1 - progress / 100)));

  return (
    <div style={{ position: 'relative', width: '100%', height: '380px', borderRadius: '16px', overflow: 'hidden', background: '#0F172A', border: '1px solid #334155', boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.4)' }}>
      {/* Dynamic Map SVG */}
      <svg
        style={{ width: '100%', height: '100%' }}
        viewBox="0 0 640 380"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="webMapBg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0B1329" />
            <stop offset="50%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#080F1E" />
          </linearGradient>

          <filter id="courierGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="4" />
          </filter>
        </defs>

        {/* Map Base */}
        <rect width="640" height="380" fill="url(#webMapBg)" />

        {/* Grid Coordinates (OSM Grid Simulation) */}
        <g stroke="#1E293B" strokeWidth="1" strokeDasharray="3,4" opacity="0.4">
          <line x1="0" y1="80" x2="640" y2="80" />
          <line x1="0" y1="160" x2="640" y2="160" />
          <line x1="0" y1="240" x2="640" y2="240" />
          <line x1="0" y1="320" x2="640" y2="320" />
          <line x1="100" y1="0" x2="100" y2="380" />
          <line x1="200" y1="0" x2="200" y2="380" />
          <line x1="300" y1="0" x2="300" y2="380" />
          <line x1="400" y1="0" x2="400" y2="380" />
          <line x1="500" y1="0" x2="500" y2="380" />
        </g>

        {/* City Arterials */}
        <path d="M 0 120 Q 300 100 640 140" stroke="#1E2B4A" strokeWidth="7" fill="none" />
        <path d="M 0 240 Q 320 220 640 260" stroke="#1E2B4A" strokeWidth="8" fill="none" />
        <path d="M 180 0 Q 240 200 200 380" stroke="#1E2B4A" strokeWidth="8" fill="none" />
        <path d="M 440 0 Q 400 180 460 380" stroke="#1E2B4A" strokeWidth="6" fill="none" />

        {/* River (Ciliwung River) */}
        <path
          d="M 320 0 C 300 80, 360 160, 310 240 C 270 300, 330 350, 340 380"
          stroke="#0E3A5A"
          strokeWidth="6"
          fill="none"
          opacity="0.6"
        />

        {/* Major District Badges */}
        <text x="70" y="45" fill="#475569" fontSize="11" fontWeight="700">JAKARTA PUSAT</text>
        <text x="210" y="85" fill="#64748B" fontSize="10" fontWeight="600">MONUMEN NASIONAL</text>
        <text x="290" y="140" fill="#64748B" fontSize="10" fontWeight="600">BUNDARAN HI</text>
        <text x="430" y="245" fill="#475569" fontSize="11" fontWeight="700">JAKARTA SELATAN</text>
        <text x="480" y="345" fill="#64748B" fontSize="10" fontWeight="600">CILANDAK / MARGONDA</text>

        {/* ACTIVE ROUTE (Polyline) */}
        <path
          d="M 140 55 L 220 95 L 280 150 L 340 210 L 420 260 L 500 310"
          stroke="#10B981"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.25"
        />
        <path
          d="M 140 55 L 220 95 L 280 150 L 340 210 L 420 260 L 500 310"
          stroke="#10B981"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="8,6"
          className="animate-dash"
        />

        {/* PICKUP MARKER (Hotel) */}
        <circle cx="140" cy="55" r="16" fill="#10B981" fillOpacity="0.2" />
        <circle cx="140" cy="55" r="8" fill="#10B981" stroke="#ffffff" strokeWidth="2.5" />
        <g transform="translate(140, 30)">
          <rect x="-65" y="-14" width="130" height="20" rx="6" fill="#065F46" />
          <text x="0" y="0" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700">
            Hotel Borobudur
          </text>
        </g>

        {/* DELIVERY MARKER (Shelter) */}
        <circle cx="500" cy="310" r="16" fill="#EF4444" fillOpacity="0.2" />
        <circle cx="500" cy="310" r="8" fill="#EF4444" stroke="#ffffff" strokeWidth="2.5" />
        <g transform="translate(500, 340)">
          <rect x="-65" y="-4" width="130" height="20" rx="6" fill="#991B1B" />
          <text x="0" y="10" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700">
            Panti Asuhan An-Nur
          </text>
        </g>

        {/* MOVING COURIER */}
        <g transform={`translate(${courierPos.x}, ${courierPos.y})`}>
          <circle r="18" fill="#F59E0B" fillOpacity="0.25" filter="url(#courierGlow)" />
          <circle r="9" fill="#F59E0B" stroke="#ffffff" strokeWidth="2" />
          <circle r="3.5" fill="#ffffff" />
          <g transform="translate(0, -18)">
            <rect x="-35" y="-12" width="70" height="16" rx="4" fill="#F59E0B" />
            <text x="0" y="-1" textAnchor="middle" fill="#0F172A" fontSize="9" fontWeight="800">
              COURIER
            </text>
          </g>
        </g>
      </svg>

      {/* Map Control HUD Overlay */}
      <div style={{ position: 'absolute', top: '16px', left: '16px', right: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'none' }}>
        <div style={{ display: 'flex', gap: '8px', pointerEvents: 'auto' }}>
          <div style={{ background: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(8px)', padding: '6px 14px', borderRadius: '9999px', border: '1px solid rgba(16, 185, 129, 0.4)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981', display: 'inline-block' }}></span>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#A7F3D0' }}>
              {isDelivered ? 'Delivery Complete' : `Active Route • ${distance} km total`}
            </span>
          </div>

          <div style={{ background: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(8px)', padding: '6px 14px', borderRadius: '9999px', border: '1px solid rgba(245, 158, 11, 0.4)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Navigation style={{ width: '13px', height: '13px', color: '#F59E0B' }} />
            <span style={{ fontSize: '12px', fontWeight: 800, color: '#FDE68A' }}>
              {isDelivered ? 'Handover Confirmed' : `ETA: ~${currentEta} mins`}
            </span>
          </div>
        </div>

        {/* Live Simulation Controls */}
        <div style={{ display: 'flex', gap: '6px', pointerEvents: 'auto' }}>
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            style={{ background: 'rgba(15, 23, 42, 0.85)', border: '1px solid rgba(255,255,255,0.2)', padding: '6px 12px', borderRadius: '8px', color: '#fff', fontSize: '11px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            {isPlaying ? <Pause style={{ width: '12px', height: '12px' }} /> : <Play style={{ width: '12px', height: '12px' }} />}
            {isPlaying ? 'Pause Sim' : 'Play Sim'}
          </button>
          <button
            onClick={() => setProgress(0)}
            style={{ background: 'rgba(15, 23, 42, 0.85)', border: '1px solid rgba(255,255,255,0.2)', padding: '6px 10px', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
            title="Reset courier position"
          >
            <RotateCcw style={{ width: '12px', height: '12px' }} />
          </button>
        </div>
      </div>

      {/* Bottom Food Safety Window Bar */}
      <div style={{ position: 'absolute', bottom: '12px', left: '16px', right: '16px', background: 'rgba(15, 23, 42, 0.9)', backdropFilter: 'blur(8px)', padding: '10px 16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck style={{ width: '16px', height: '16px', color: '#10B981' }} />
          <span style={{ fontSize: '12px', color: '#CBD5E1' }}>
            Autonomous Route Dispatch: <strong style={{ color: '#fff' }}>Arrival strictly before expiration window (T_ETA &lt; T_exp)</strong>
          </span>
        </div>
        <span style={{ fontSize: '11px', fontWeight: 600, color: '#F59E0B' }}>
          OpenStreetMap & Mapbox Telemetry API
        </span>
      </div>
    </div>
  );
}
