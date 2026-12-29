import { useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, useMapEvents, useMap } from 'react-leaflet';

const MADURAI = [9.9252, 78.1198];

function Clicker({ onChange }) {
  useMapEvents({ click: (e) => onChange({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

function FlyTo({ target }) {
  const map = useMap();
  if (target) map.setView([target.lat, target.lng], 17);
  return null;
}

export default function LocationPicker({ value, onChange }) {
  const [flyTarget, setFlyTarget] = useState(null);

  const useMyLocation = () => {
    if (!navigator.geolocation) return alert('Geolocation is not supported');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        onChange(p);
        setFlyTarget(p);
      },
      () => alert('Could not get your location. Click on the map instead.')
    );
  };

  return (
    <div>
      <button type="button" className="btn small" onClick={useMyLocation}>Use my current location</button>
      <p className="muted">Or click on the map to mark the exact spot.</p>
      <MapContainer center={MADURAI} zoom={14} style={{ height: 300, borderRadius: 8 }}>
        <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Clicker onChange={onChange} />
        <FlyTo target={flyTarget} />
        {value && <CircleMarker center={[value.lat, value.lng]} radius={10} pathOptions={{ color: '#b91c1c', fillOpacity: 0.7 }} />}
      </MapContainer>
      {value && <p className="muted">Selected: {value.lat.toFixed(5)}, {value.lng.toFixed(5)}</p>}
    </div>
  );
}