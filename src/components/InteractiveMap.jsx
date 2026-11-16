import React, { useState, useEffect, useMemo } from 'react';
import { Navigation, ShieldCheck, Play, Pause, RotateCcw } from 'lucide-react';

export default function InteractiveMap({ 
  pickup = { name: 'Hotel Borobudur', address: 'Pasar Baru, Jakarta Pusat' },
  delivery = { name: 'Panti Asuhan An-Nur', address: 'Cilandak, Jakarta Selatan' },
  eta = 18,
  distance = 8.4,
  isDelivered = false,
  routePolyline = []
}) {
  const [progress, setProgress] = useState(42);
  const [isPlaying, setIsPlaying] = useState(true);

  const effectiveProgress = isDelivered ? 100 : progress;

  useEffect(() => {
    if (isDelivered || !isPlaying) return;

    const interval = setInterval(() => {
      setProgress((prev) => (prev >= 98 ? 98 : prev + 0.5));
    }, 400);

    return () => clearInterval(interval);
  }, [isPlaying, isDelivered]);

  // Project either live OSRM GeoJSON polyline or default Jakarta waypoints into SVG space
  const waypoints = useMemo(() => {
    if (Array.isArray(routePolyline) && routePolyline.length >= 2) {
      const lats = routePolyline.map(p => p.latitude);
      const lngs = routePolyline.map(p => p.longitude);
      const minLat = Math.min(...lats);
      const maxLat = Math.max(...lats);
      const minLng = Math.min(...lngs);
      const maxLng = Math.max(...lngs);
      const latSpan = maxLat - minLat || 0.01;
      const lngSpan = maxLng - minLng || 0.01;

      // Downsample to at most 40 points for smooth SVG rendering
      const step = Math.max(1, Math.floor(routePolyline.length / 40));
      const sampled = routePolyline.filter((_, idx) => idx % step === 0 || idx === routePolyline.length - 1);

      return sampled.map(pt => ({
        x: 110 + ((pt.longitude - minLng) / lngSpan) * 420,
        y: 310 - ((pt.latitude - minLat) / latSpan) * 240
      }));
    }

    return [
      { x: 130, y: 60 },
      { x: 210, y: 105 },
      { x: 280, y: 155 },
      { x: 350, y: 215 },
      { x: 425, y: 265 },
      { x: 505, y: 315 }
    ];
  }, [routePolyline]);

  const svgPath = useMemo(() => {
    return waypoints
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');
  }, [waypoints]);

  const getPositionOnPath = (pct) => {
    const totalSegments = waypoints.length - 1;
    if (totalSegments <= 0) return waypoints[0] || { x: 130, y: 60 };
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

  const startPt = waypoints[0];
  const endPt = waypoints[waypoints.length - 1];
  const courierPos = getPositionOnPath(effectiveProgress);
  const currentEta = Math.max(1, Math.round((eta || 15) * (1 - effectiveProgress / 100)));

  return (
    <div 
      style={{ 
        position: 'relative', 
        width: '100%', 
        height: '370px', 
        borderRadius: '8px', 
        overflow: 'hidden', 
        backgroundColor: '#F3F2EE', 
        border: '1px solid var(--border-subtle)' 
      }}
    >
      <svg
        style={{ width: '100%', height: '100%' }}
        viewBox="0 0 640 370"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern id="urbanBlocks" width="40" height="40" patternUnits="userSpaceOnUse">
            <rect width="38" height="38" fill="#FAF9F5" stroke="#EFECE5" strokeWidth="1" rx="2" />
          </pattern>
        </defs>

        <rect width="640" height="370" fill="#EFECE6" />
        <rect x="15" y="15" width="610" height="340" fill="url(#urbanBlocks)" opacity="0.85" />

        {/* Urban Grid Roads */}
        <path d="M 0 110 Q 300 90 640 130" stroke="#FFFFFF" strokeWidth="7" fill="none" />
        <path d="M 0 230 Q 320 210 640 250" stroke="#FFFFFF" strokeWidth="8" fill="none" />
        <path d="M 175 0 Q 235 200 195 370" stroke="#FFFFFF" strokeWidth="8" fill="none" />
        <path d="M 435 0 Q 395 180 455 370" stroke="#FFFFFF" strokeWidth="7" fill="none" />

        {/* ACTIVE ROUTE (OSRM Polyline) */}
        <path
          d={svgPath}
          stroke="#C25327"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          opacity="0.18"
        />
        <path
          d={svgPath}
          stroke="#C25327"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* PICKUP POINT */}
        <circle cx={startPt.x} cy={startPt.y} r="12" fill="#2A6B48" fillOpacity="0.15" />
        <circle cx={startPt.x} cy={startPt.y} r="5" fill="#2A6B48" stroke="#ffffff" strokeWidth="1.5" />
        <g transform={`translate(${startPt.x}, ${Math.max(24, startPt.y - 22)})`}>
          <rect x="-56" y="-12" width="112" height="17" rx="3" fill="#1C1E21" />
          <text x="0" y="0" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="600">
            {(pickup?.name || 'Pickup').slice(0, 20)}
          </text>
        </g>

        {/* DELIVERY POINT */}
        <circle cx={endPt.x} cy={endPt.y} r="12" fill="#B9382E" fillOpacity="0.15" />
        <circle cx={endPt.x} cy={endPt.y} r="5" fill="#B9382E" stroke="#ffffff" strokeWidth="1.5" />
        <g transform={`translate(${endPt.x}, ${Math.min(342, endPt.y + 24)})`}>
          <rect x="-60" y="-3" width="120" height="17" rx="3" fill="#1C1E21" />
          <text x="0" y="9" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="600">
            {(delivery?.name || 'Dropoff').slice(0, 22)}
          </text>
        </g>

        {/* MOVING COURIER PIN */}
        <g transform={`translate(${courierPos.x}, ${courierPos.y})`}>
          <circle r="10" fill="#C07314" fillOpacity="0.2" />
          <circle r="5" fill="#C07314" stroke="#ffffff" strokeWidth="1.5" />
          <g transform="translate(0, -12)">
            <rect x="-26" y="-10" width="52" height="14" rx="2" fill="#C07314" />
            <text x="0" y="0" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="700">
              COURIER
            </text>
          </g>
        </g>
      </svg>

      {/* Top Map HUD Controls */}
      <div 
        style={{ 
          position: 'absolute', 
          top: '12px', 
          left: '12px', 
          right: '12px', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          pointerEvents: 'none' 
        }}
      >
        <div style={{ display: 'flex', gap: '8px', pointerEvents: 'auto', flexWrap: 'wrap' }}>
          <div 
            style={{ 
              backgroundColor: '#FFFFFF', 
              padding: '4px 10px', 
              borderRadius: '4px', 
              border: '1px solid var(--border-subtle)', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '6px' 
            }}
          >
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--brand-forest)' }} />
            <span style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
              {isDelivered ? 'Trip Concluded' : `${distance} km total`}
            </span>
          </div>

          <div 
            style={{ 
              backgroundColor: '#FFFFFF', 
              padding: '4px 10px', 
              borderRadius: '4px', 
              border: '1px solid var(--border-subtle)', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '5px' 
            }}
          >
            <Navigation style={{ width: '11px', height: '11px', color: 'var(--brand-amber)' }} />
            <span className="num" style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
              {isDelivered ? 'Arrived' : `ETA ~${currentEta} min`}
            </span>
          </div>
        </div>

        {/* Simulation Controls */}
        <div style={{ display: 'flex', gap: '4px', pointerEvents: 'auto' }}>
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            disabled={isDelivered}
            style={{ 
              backgroundColor: '#FFFFFF', 
              border: '1px solid var(--border-subtle)', 
              padding: '4px 8px', 
              borderRadius: '4px', 
              color: 'var(--text-secondary)', 
              fontSize: '11px', 
              fontWeight: 600, 
              display: 'flex', 
              alignItems: 'center', 
              gap: '4px',
              opacity: isDelivered ? 0.5 : 1,
              cursor: isDelivered ? 'default' : 'pointer'
            }}
          >
            {isPlaying && !isDelivered ? <Pause style={{ width: '10px', height: '10px' }} /> : <Play style={{ width: '10px', height: '10px' }} />}
            <span>{isPlaying && !isDelivered ? 'Pause' : 'Play'}</span>
          </button>
          <button
            onClick={() => setProgress(0)}
            disabled={isDelivered}
            style={{ 
              backgroundColor: '#FFFFFF', 
              border: '1px solid var(--border-subtle)', 
              padding: '4px 6px', 
              borderRadius: '4px', 
              color: 'var(--text-secondary)', 
              opacity: isDelivered ? 0.5 : 1,
              cursor: isDelivered ? 'default' : 'pointer'
            }}
            title="Reset Courier"
          >
            <RotateCcw style={{ width: '10px', height: '10px' }} />
          </button>
        </div>
      </div>

      {/* Bottom Food Safety Window Bar */}
      <div 
        style={{ 
          position: 'absolute', 
          bottom: '10px', 
          left: '12px', 
          right: '12px', 
          backgroundColor: 'rgba(255, 255, 255, 0.95)', 
          padding: '6px 12px', 
          borderRadius: '4px', 
          border: '1px solid var(--border-subtle)', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '6px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <ShieldCheck style={{ width: '14px', height: '14px', color: 'var(--brand-forest)' }} />
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
            Route Window: <strong style={{ color: 'var(--text-primary)' }}>T_current + ETA &lt; T_expiration</strong>
          </span>
        </div>
        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
          {routePolyline?.length > 1 ? 'Live OSRM Road Geometry' : 'OpenStreetMap Telemetry'}
        </span>
      </div>
    </div>
  );
}