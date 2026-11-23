import React, { useEffect, useRef } from 'react';

function ensureLeaflet() {
  return new Promise((resolve) => {
    if (window.L) {
      resolve(window.L);
      return;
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
    document.head.appendChild(script);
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
  const mapInstanceRef = useRef(null);
  const layersRef = useRef(null);

  // 1. Initialize Map Once
  useEffect(() => {
    let active = true;

    ensureLeaflet().then((L) => {
      if (!active || !mapRef.current || mapInstanceRef.current) return;

      const map = L.map(mapRef.current, {
        zoomControl: true,
        attributionControl: true
      }).setView([-6.2088, 106.8456], 12);

      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);

      layersRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;

      // Invalidate size immediately and after layout rendering
      map.invalidateSize();
      const t1 = setTimeout(() => map && map.invalidateSize(), 150);
      const t2 = setTimeout(() => map && map.invalidateSize(), 450);

      // ResizeObserver to automatically adjust whenever the container dimensions change
      let ro;
      if (typeof window !== 'undefined' && window.ResizeObserver && mapRef.current) {
        ro = new ResizeObserver(() => {
          if (mapInstanceRef.current) {
            mapInstanceRef.current.invalidateSize();
          }
        });
        ro.observe(mapRef.current);
      }

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        if (ro) ro.disconnect();
      };
    });

    return () => {
      active = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        layersRef.current = null;
      }
    };
  }, []);

  // 2. Smoothly update route line, markers, and bounds without destroying the map
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layers = layersRef.current;
    if (!map || !layers || !window.L) return;

    const L = window.L;
    layers.clearLayers();

    const startCoord =
      Array.isArray(routePolyline) && routePolyline.length > 0
        ? routePolyline[0]
        : [pickup?.lat || -6.1702, pickup?.lng || 106.8310];

    const endCoord =
      Array.isArray(routePolyline) && routePolyline.length > 1
        ? routePolyline[routePolyline.length - 1]
        : [delivery?.lat || -6.2889, delivery?.lng || 106.7963];

    // Custom high-contrast HTML div icons for Pickup (Green) and Dropoff (Orange)
    const pickupIcon = L.divIcon({
      className: 'custom-map-pin',
      html: `<div style="background-color:#2A6B48;width:30px;height:30px;border-radius:50%;border:2.5px solid #FFFFFF;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 8px rgba(0,0,0,0.35);color:#FFFFFF;font-size:12px;font-weight:800;font-family:sans-serif;">P</div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      popupAnchor: [0, -15]
    });

    const dropoffIcon = L.divIcon({
      className: 'custom-map-pin',
      html: `<div style="background-color:#FF7700;width:30px;height:30px;border-radius:50%;border:2.5px solid #FFFFFF;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 8px rgba(0,0,0,0.35);color:#FFFFFF;font-size:12px;font-weight:800;font-family:sans-serif;">D</div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      popupAnchor: [0, -15]
    });

    const pickupMarker = L.marker(startCoord, { icon: pickupIcon }).bindPopup(
      `<strong>Pickup:</strong> ${pickup?.name || 'Hotel Donor'}`
    );
    const dropoffMarker = L.marker(endCoord, { icon: dropoffIcon }).bindPopup(
      `<strong>Dropoff:</strong> ${delivery?.name || 'Beneficiary Shelter'}`
    );

    layers.addLayer(pickupMarker);
    layers.addLayer(dropoffMarker);

    const lineCoords =
      Array.isArray(routePolyline) && routePolyline.length > 1
        ? routePolyline
        : [startCoord, endCoord];

    const polyline = L.polyline(lineCoords, {
      color: isDelivered ? '#15803D' : '#FF7700',
      weight: 5,
      opacity: 0.9,
      lineJoin: 'round'
    });
    layers.addLayer(polyline);

    try {
      const bounds = L.latLngBounds(lineCoords);
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 });
      }
    } catch {
      map.setView(startCoord, 13);
    }

    map.invalidateSize();
    const t = setTimeout(() => map && map.invalidateSize(), 200);
    return () => clearTimeout(t);
  }, [
    pickup?.name,
    pickup?.address,
    pickup?.lat,
    pickup?.lng,
    delivery?.name,
    delivery?.address,
    delivery?.lat,
    delivery?.lng,
    isDelivered,
    routePolyline
  ]);

  return (
    <div style={{ borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border-subtle)', backgroundColor: 'var(--surface)' }}>
      <div ref={mapRef} style={{ width: '100%', height: '310px', minHeight: '310px', zIndex: 1 }} />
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
