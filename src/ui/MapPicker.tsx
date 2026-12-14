import { useEffect, useRef, useState } from 'react';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { ObserverLocation } from '../astro/coords';
import { strings } from './strings';

interface MapPickerProps {
  center: ObserverLocation;
  onChoose: (latitude: number, longitude: number) => void;
}

export function MapPicker({ center, onChoose }: MapPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);
  const chooseRef = useRef(onChoose);
  const [mapError, setMapError] = useState('');
  chooseRef.current = onChoose;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, { zoomControl: true, attributionControl: true })
      .setView([center.latitudeDeg, center.longitudeDeg], 4);
    map.attributionControl.setPrefix(false);
    map.attributionControl.addAttribution(
      '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>',
    ).addTo(map);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '',
    }).addTo(map);
    const marker = L.circleMarker([center.latitudeDeg, center.longitudeDeg], {
      radius: 8, color: '#f8fafc', weight: 2, fillColor: '#2563eb', fillOpacity: 0.95,
    }).addTo(map);
    map.on('click', (event: L.LeafletMouseEvent) => {
      marker.setLatLng(event.latlng);
      chooseRef.current(event.latlng.lat, event.latlng.lng);
    });
    map.on('error', () => setMapError(strings.location.mapError));
    mapRef.current = map;
    markerRef.current = marker;
    const resize = window.setTimeout(() => map.invalidateSize(), 100);
    return () => {
      window.clearTimeout(resize);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [center.latitudeDeg, center.longitudeDeg]);

  return (
    <div className="map-picker-wrap">
      <div ref={containerRef} className="map-picker" aria-label={strings.location.mapLabel} />
      {mapError && <p className="location-error" role="status">{mapError}</p>}
    </div>
  );
}
