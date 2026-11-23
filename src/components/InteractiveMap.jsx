import React, { useEffect, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default function InteractiveMap({
  pickup,
  delivery,
  eta,
  distance,
  isDelivered,
  routePolyline = []
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layersGroupRef = useRef(null);
  const [hasError, setHasError] = useState(false);

  // Initialize and update map layers in a unified, safe lifecycle
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    try {
      // 1. Create Leaflet map instance if not already created
      if (!mapInstanceRef.current) {
        if (container._leaflet_id) {
          delete container._leaflet_id;
        }

        const map = L.map(container, {
          zoomControl: true,
          attributionControl: true
        }).setView([-6.2088, 106.8456], 12);

        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);

        layersGroupRef.current = L.layerGroup().addTo(map);
        mapInstanceRef.current = map;
      }

      const map = mapInstanceRef.current;
      const layers = layersGroupRef.current;

      if (map && layers) {
        layers.clearLayers();

        const startCoord =
          Array.isArray(routePolyline) && routePolyline.length > 0 && Array.isArray(routePolyline[0])
            ? routePolyline[0]
            : [pickup?.lat || -6.1702, pickup?.lng || 106.8310];

        const endCoord =
          Array.isArray(routePolyline) && routePolyline.length > 1 && Array.isArray(routePolyline[routePolyline.length - 1])
            ? routePolyline[routePolyline.length - 1]
            : [delivery?.lat || -6.2889, delivery?.lng || 106.7963];

        // Custom high-contrast HTML div icons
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

        const pMarker = L.marker(startCoord, { icon: pickupIcon }).bindPopup(
          `<strong>Pickup:</strong> ${pickup?.name || 'Hotel Donor'}`
        );
        const dMarker = L.marker(endCoord, { icon: dropoffIcon }).bindPopup(
          `<strong>Dropoff:</strong> ${delivery?.name || 'Beneficiary Shelter'}`
        );

        layers.addLayer(pMarker);
        layers.addLayer(dMarker);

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
        setTimeout(() => {
          if (mapInstanceRef.current) mapInstanceRef.current.invalidateSize();
        }, 200);
      }
    } catch (err) {
      console.error('InteractiveMap init error:', err);
      setHasError(true);
    }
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

  // Cleanup map instance safely on unmount
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch {
          // ignore cleanup errors
        }
        mapInstanceRef.current = null;
        layersGroupRef.current = null;
      }
    };
  }, []);

  return (
    <div style={{ borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border-subtle)', backgroundColor: 'var(--surface)' }}>
      {hasError ? (
        <div style={{ height: '310px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px', textAlign: 'center', backgroundColor: '#F8F9FA' }}>
          <MapPin style={{ width: '36px', height: '36px', color: '#FF7700', marginBottom: '8px' }} />
          <strong style={{ fontSize: '14px', color: '#1C1E21' }}>Street Navigation Active</strong>
          <span style={{ fontSize: '12px', color: '#52565D', marginTop: '4px' }}>
            {pickup?.name || 'Hotel Donor'} &rarr; {delivery?.name || 'Beneficiary Shelter'}
          </span>
          <span style={{ fontSize: '11px', color: '#848890', marginTop: '2px' }}>
            Distance: {distance} km &bull; ETA: {eta} mins
          </span>
        </div>
      ) : (
        <div ref={mapContainerRef} style={{ width: '100%', height: '310px', minHeight: '310px', zIndex: 1 }} />
      )}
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
