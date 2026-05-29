import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";
import type { LatLngLiteral } from "leaflet";
import L from "leaflet";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete (L.Icon.Default.prototype as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

interface LocationPickerProps {
  selectedPosition: LatLngLiteral | null;
  onLocationChange: (position: LatLngLiteral) => void;
}

const defaultCenter: LatLngLiteral = { lat: 28.6139, lng: 77.209 };

function ClickHandler({ onLocationChange }: { onLocationChange: (position: LatLngLiteral) => void }) {
  useMapEvents({
    click(event) {
      onLocationChange(event.latlng);
    },
  });

  return null;
}

function LocationPicker({ selectedPosition, onLocationChange }: LocationPickerProps) {
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      return;
    }

    navigator.geolocation.getCurrentPosition((position) => {
      onLocationChange({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      });
    });
  };

  return (
    <div className="space-y-2">
      <div className="h-60 overflow-hidden rounded-xl border border-slate-300">
        <MapContainer
          center={selectedPosition ?? defaultCenter}
          zoom={selectedPosition ? 15 : 12}
          scrollWheelZoom
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onLocationChange={onLocationChange} />
          {selectedPosition ? <Marker position={selectedPosition} /> : null}
        </MapContainer>
      </div>

      <button
        type="button"
        onClick={handleUseCurrentLocation}
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700"
      >
        Use my current location
      </button>
      <p className="text-xs text-slate-500">Click on the map to pin your home location.</p>
    </div>
  );
}

export default LocationPicker;
