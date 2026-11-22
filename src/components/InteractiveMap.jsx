import React, { useEffect, useRef } from 'react';

function ensureLeaflet() {
  return new Promise((resolve) => {
    if (window.L) {
      resolve(window.L);
      return;
    }
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }
    const existing = document.getElementById('leaflet-js');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.L));
      return;
    }
    const script = document.createElement('script');
    script.id = 'leaflet-js';
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => resolve(window.L);
    document.body.appendChild(script);
  });
}

export default function InteractiveMap({
  pickup,
  delivery,
  eta,
  distance,
  isDelivered,
  routePolyline = []
}) {
  const mapRef = useRef(null);
  const instanceRef = useRef(null);

  useEffect(() => {
    let active = true;
    ensureLeaflet().then((L) => {
      if (!active || !mapRef.current) return;

      if (instanceRef.current) {
        instanceRef.current.remove();
        instanceRef.current = null;
      }

      const startCoord =
        Array.isArray(routePolyline) && routePolyline.length > 0
          ? routePolyline[0]
          : [pickup?.lat || -6.1702, pickup?.lng || 106.8310];

      const endCoord =
        Array.isArray(routePolyline) && routePolyline.length > 1
          ? routePolyline[routePolyline.length - 1]
          : [delivery?.lat || -6.2889, delivery?.lng || 106.7963];

      const map = L.map(mapRef.current).setView(startCoord, 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap &bull; OSRM Routing'
      }).addTo(map);

      const pickupMarker = L.marker(startCoord).addTo(map);
      pickupMarker.bindPopup(`<strong>Pickup:</strong> ${pickup?.name || 'Hotel Donor'}`);

      const dropoffMarker = L.marker(endCoord).addTo(map);
      dropoffMarker.bindPopup(`<strong>Dropoff:</strong> ${delivery?.name || 'Beneficiary Shelter'}`);

      const lineCoords =
        Array.isArray(routePolyline) && routePolyline.length > 1
          ? routePolyline
          : [startCoord, endCoord];

      const polyline = L.polyline(lineCoords, {
        color: isDelivered ? '#15803D' : '#C2410C',
        weight: 4,
        opacity: 0.85
      }).addTo(map);

      map.fitBounds(polyline.getBounds(), { padding: [32, 32] });
      instanceRef.current = map;
    });

    return () => {
      active = false;
      if (instanceRef.current) {
        instanceRef.current.remove();
        instanceRef.current = null;
      }
    };
  }, [pickup, delivery, isDelivered, routePolyline]);

  return (
    <div style={{ borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border-subtle)', backgroundColor: 'var(--surface)' }}>
      <div ref={mapRef} style={{ width: '100%', height: '310px', zIndex: 1 }} />
      <div
        style={{
          padding: '10px 14px',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '12px',
          color: 'var(--text-secondary)',
          backgroundColor: 'var(--surface-subtle)'
        }}
      >
        <span>OSRM Street Geometry ({distance} km)</span>
        <span className="num" style={{ fontWeight: 600, color: isDelivered ? 'var(--brand-forest)' : 'var(--brand-primary)' }}>
          {isDelivered ? 'Delivered' : `ETA: ${eta} mins`}
        </span>
      </div>
    </div>
  );
}