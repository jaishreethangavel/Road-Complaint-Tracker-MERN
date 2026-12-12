// Purpose: a small map where the user clicks to choose where the problem is.
// Connects to: used inside ComplaintForm.jsx. It reports the clicked point upward
// through the onPick function (a "prop").

import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Vite changes image paths, so Leaflet's default marker needs these paths set by hand.
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

const DEFAULT_CENTER = [10.5906, 77.2482]; // Udumalpet; change to your own town

// Listens for clicks on the map. It renders nothing visible.
function ClickListener({ onPick }) {
  useMapEvents({
    click(event) {
      onPick({ lat: event.latlng.lat, lng: event.latlng.lng });
    },
  });
  return null;
}

function MapPicker({ position, onPick }) {
  return (
    <MapContainer center={DEFAULT_CENTER} zoom={13} className="map-picker">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickListener onPick={onPick} />
      {position && <Marker position={[position.lat, position.lng]} />}
    </MapContainer>
  );
}

export default MapPicker;
