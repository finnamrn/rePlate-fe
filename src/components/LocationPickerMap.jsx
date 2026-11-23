import React, { useEffect, useRef, useState } from 'react';
import { Search, MapPin } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default function LocationPickerMap({
  address,
  onAddressChange,
  latitude,
  longitude,
  onCoordinatesChange
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState(address || '');
  const [searching, setSearching] = useState(false);

  const defaultLat = latitude ?? -6.2088;
  const defaultLng = longitude ?? 106.8456;

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current).setView([defaultLat, defaultLng], 13);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    const pinIcon = L.divIcon({
      className: 'custom-picker-pin',
      html: `<div style="background-color:#FF7700;width:32px;height:32px;border-radius:50%;border:2.5px solid #FFFFFF;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 8px rgba(0,0,0,0.35);color:#FFFFFF;font-size:14px;font-weight:800;font-family:sans-serif;">📍</div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    const marker = L.marker([defaultLat, defaultLng], { draggable: true, icon: pinIcon }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      onCoordinatesChange(Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6)));
    });

    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      marker.setLatLng([lat, lng]);
      onCoordinatesChange(Number(lat.toFixed(6)), Number(lng.toFixed(6)));
    });

    mapInstanceRef.current = map;
    markerRef.current = marker;

    map.invalidateSize();
    const t1 = setTimeout(() => {
      if (mapInstanceRef.current) mapInstanceRef.current.invalidateSize();
    }, 150);
    const t2 = setTimeout(() => {
      if (mapInstanceRef.current) mapInstanceRef.current.invalidateSize();
    }, 450);

    let ro;
    if (typeof window !== 'undefined' && window.ResizeObserver && mapContainerRef.current) {
      ro = new ResizeObserver(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      });
      ro.observe(mapContainerRef.current);
    }

    if (latitude == null || longitude == null) {
      onCoordinatesChange(Number(defaultLat.toFixed(6)), Number(defaultLng.toFixed(6)));
    }

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      if (ro) ro.disconnect();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  const handleSearchLocation = async () => {
    const q = searchQuery.trim();
    if (!q) return;
    setSearching(true);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`;
      const res = await fetch(url, {
        headers: { 'Accept-Language': 'en,id' }
      });
      const results = await res.json();
      if (Array.isArray(results) && results.length > 0) {
        const hit = results[0];
        const lat = Number(parseFloat(hit.lat).toFixed(6));
        const lng = Number(parseFloat(hit.lon).toFixed(6));
        onCoordinatesChange(lat, lng);
        if (onAddressChange) {
          onAddressChange(hit.display_name);
        }
        if (mapInstanceRef.current && markerRef.current) {
          mapInstanceRef.current.setView([lat, lng], 16);
          markerRef.current.setLatLng([lat, lng]);
        }
      }
    } catch {
      // Ignore geocoding network hiccups
    } finally {
      setSearching(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>Search Address &amp; Drop Pinpoint</span>
        {latitude != null && longitude != null && (
          <span className="num" style={{ fontSize: '11px', color: 'var(--brand-forest)', fontWeight: 600 }}>
            <MapPin style={{ width: '11px', height: '11px', display: 'inline', marginRight: '2px' }} />
            {latitude}, {longitude}
          </span>
        )}
      </label>

      <div style={{ display: 'flex', gap: '6px' }}>
        <input
          type="text"
          className="form-control"
          placeholder="Search street, hotel, or building (e.g. Hotel Borobudur Jakarta)"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            if (onAddressChange) onAddressChange(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleSearchLocation();
            }
          }}
        />
        <button
          type="button"
          onClick={handleSearchLocation}
          disabled={searching}
          className="btn btn-secondary"
          style={{ flexShrink: 0, padding: '0 12px' }}
        >
          <Search style={{ width: '14px', height: '14px' }} />
          <span>{searching ? '...' : 'Find'}</span>
        </button>
      </div>

      <div
        ref={mapContainerRef}
        style={{
          width: '100%',
          height: '185px',
          borderRadius: '8px',
          border: '1px solid var(--border-strong)',
          overflow: 'hidden',
          zIndex: 1
        }}
      />
      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
        Click anywhere on the map or drag the blue marker to fine-tune your exact pickup/dropoff coordinate.
      </span>
    </div>
  );
}