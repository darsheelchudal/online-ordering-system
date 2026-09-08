import {Fragment, useEffect, useState} from "react";
import {CircleMarker, MapContainer, Polyline, Popup, TileLayer, useMap} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type {DeliveryPersonType} from "../../types/orders";

type Coordinates = [number, number];

interface AssignmentMapProps {
    customer: Coordinates;
    customerName?: string;
    riders: DeliveryPersonType[];
}

function FitMap({points}: {points: Coordinates[]}) {
    const map = useMap();
    useEffect(() => {
        if (points.length > 1) map.fitBounds(points, {padding: [30, 30]});
    }, [map, points]);
    return null;
}

export default function AssignmentMap({customer, customerName = "Customer", riders}: AssignmentMapProps) {
    const validRiders = riders.filter((rider) => rider.current_lat != null && rider.current_lon != null);
    const points = [customer, ...validRiders.map((rider) => [Number(rider.current_lat), Number(rider.current_lon)] as Coordinates)];
    const [routes, setRoutes] = useState<Record<number, Coordinates[]>>({});

    useEffect(() => {
        let cancelled = false;
        const loadRoutes = async () => {
            const nextRoutes: Record<number, Coordinates[]> = {};
            await Promise.all(validRiders.map(async (rider) => {
                const riderLatitude = Number(rider.current_lat);
                const riderLongitude = Number(rider.current_lon);
                try {
                    const response = await fetch(`https://router.project-osrm.org/route/v1/driving/${riderLongitude},${riderLatitude};${customer[1]},${customer[0]}?overview=full&geometries=geojson`);
                    const result = await response.json() as {routes?: {geometry?: {coordinates: [number, number][]}}[]};
                    const coordinates = result.routes?.[0]?.geometry?.coordinates;
                    if (coordinates) nextRoutes[rider.deliveryperson_id] = coordinates.map(([longitude, latitude]) => [latitude, longitude]);
                } catch {
                    // Keep the straight-line fallback when the routing service is unavailable.
                }
            }));
            if (!cancelled) setRoutes(nextRoutes);
        };
        void loadRoutes();
        return () => { cancelled = true; };
    }, [customer, validRiders]);
    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
            <MapContainer center={customer} zoom={14} scrollWheelZoom className="h-96 w-full">
                <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <FitMap points={points}/>
                <CircleMarker center={customer} radius={11} pathOptions={{color: "#ffffff", weight: 3, fillColor: "#111827", fillOpacity: 1}}>
                    <Popup>{customerName} destination</Popup>
                </CircleMarker>
                {validRiders.map((rider, index) => {
                    const riderPosition: Coordinates = [Number(rider.current_lat), Number(rider.current_lon)];
                    const color = index === 0 ? "#0f766e" : "#ea580c";
                    return (
                        <Fragment key={rider.deliveryperson_id}>
                            <Polyline positions={routes[rider.deliveryperson_id] || [riderPosition, customer]} pathOptions={{color, weight: 5, opacity: 0.8}} />
                            <CircleMarker center={riderPosition} radius={10} pathOptions={{color: "#ffffff", weight: 3, fillColor: color, fillOpacity: 1}}>
                                <Popup>{rider.name} → {customerName} · {rider.distance_km == null ? "Distance unavailable" : `${Number(rider.distance_km).toFixed(2)} km away`}</Popup>
                            </CircleMarker>
                        </Fragment>
                    );
                })}
            </MapContainer>
        </div>
    );
}
