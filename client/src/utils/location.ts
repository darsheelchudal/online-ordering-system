import type { LatLngLiteral } from "leaflet";

export const formatCoordinatesLabel = (position: LatLngLiteral) =>
  `Current location: ${position.lat.toFixed(6)}, ${position.lng.toFixed(6)}`;