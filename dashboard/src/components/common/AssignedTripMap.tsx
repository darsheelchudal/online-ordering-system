import {useEffect, useState} from "react";
import {CircleMarker, MapContainer, Polyline, Popup, TileLayer, useMap} from "react-leaflet";
import "leaflet/dist/leaflet.css";

type Coordinates = [number, number];

interface AssignedTripMapProps {
    rider: Coordinates;
    riderName: string;
    customer: Coordinates;
    customerName: string;
}

function FitMap({points}: {points: Coordinates[]}) {
    const map = useMap();
    useEffect(() => {
        map.fitBounds(points, {padding: [30, 30]});
    }, [map, points]);
    return null;
}

export default function AssignedTripMap({rider, riderName, customer, customerName}: AssignedTripMapProps) {
    const [route, setRoute] = useState<Coordinates[]>([rider, customer]);
    const points = [rider, customer];

    useEffect(() => {
        let cancelled = false;
        fetch(`https://router.project-osrm.org/route/v1/driving/${rider[1]},${rider[0]};${customer[1]},${customer[0]}?overview=full&geometries=geojson`)
            .then((response) => response.json() as Promise<{routes?: {geometry?: {coordinates: [number, number][]}}[]}>)
            .then((result) => {
                const coordinates = result.routes?.[0]?.geometry?.coordinates;
                if (!cancelled && coordinates) setRoute(coordinates.map(([longitude, latitude]) => [latitude, longitude]));
            })
            .catch(() => undefined);
        return () => { cancelled = true; };
    }, [rider, customer]);

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
            <MapContainer center={rider} zoom={14} scrollWheelZoom className="h-96 w-full">
                <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <FitMap points={points}/>
                <Polyline positions={route} pathOptions={{color: "#0f766e", weight: 6, opacity: 0.85}} />
                <CircleMarker center={rider} radius={11} pathOptions={{color: "#ffffff", weight: 3, fillColor: "#0f766e", fillOpacity: 1}}>
                    <Popup>{riderName} current location</Popup>
                </CircleMarker>
                <CircleMarker center={customer} radius={11} pathOptions={{color: "#ffffff", weight: 3, fillColor: "#111827", fillOpacity: 1}}>
                    <Popup>{customerName} destination</Popup>
                </CircleMarker>
            </MapContainer>
            <div className="bg-white px-4 py-3 text-sm dark:bg-gray-800">
                <p className="font-semibold text-gray-900 dark:text-white">{riderName} → {customerName}</p>
                <p className="mt-1 text-xs text-gray-500">Route to the delivery destination</p>
            </div>
        </div>
    );
}
