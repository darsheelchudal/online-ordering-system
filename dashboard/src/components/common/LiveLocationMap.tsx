import {useEffect, useState} from "react";
import {CircleMarker, MapContainer, Polyline, TileLayer, useMap} from "react-leaflet";
import "leaflet/dist/leaflet.css";

type Coordinates = [number, number];

interface LiveLocationMapProps {
    latitude: number;
    longitude: number;
}

function MapViewport({position}: {position: Coordinates}) {
    const map = useMap();

    useEffect(() => {
        map.setView(position, Math.max(map.getZoom(), 15), {animate: true});
    }, [map, position]);

    return null;
}

export default function LiveLocationMap({latitude, longitude}: LiveLocationMapProps) {
    const position: Coordinates = [latitude, longitude];
    const [trail, setTrail] = useState<Coordinates[]>([position]);

    useEffect(() => {
        setTrail((currentTrail) => {
            const previous = currentTrail[currentTrail.length - 1];
            if (previous && previous[0] === latitude && previous[1] === longitude) return currentTrail;
            return [...currentTrail.slice(-49), position];
        });
    }, [latitude, longitude]);

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
            <MapContainer center={position} zoom={15} scrollWheelZoom className="h-80 w-full">
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapViewport position={position}/>
                <Polyline positions={trail} pathOptions={{color: "#465fff", weight: 5, opacity: 0.75}} />
                <CircleMarker
                    center={position}
                    radius={10}
                    pathOptions={{color: "#ffffff", weight: 3, fillColor: "#ef4444", fillOpacity: 1}}
                />
            </MapContainer>
            <div className="bg-white px-4 py-3 text-sm dark:bg-gray-800">
                <p className="font-semibold text-gray-900 dark:text-white">Current location</p>
                <p className="mt-1 text-gray-500">{latitude.toFixed(6)}, {longitude.toFixed(6)}</p>
                <p className="mt-1 text-xs text-gray-400">The blue trail shows recent location updates.</p>
            </div>
        </div>
    );
}
