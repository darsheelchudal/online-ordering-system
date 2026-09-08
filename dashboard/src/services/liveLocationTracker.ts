import {BACKEND_API_URL} from "../config/config";

const LOCATION_UPDATE_INTERVAL_MS = 1000;
const SIMULATION_SPEED_KMH = 28;

type LocationPoint = {latitude: number; longitude: number; timestamp: number};
type TrackerUpdate = (point: LocationPoint, speedKmh: number, source: string) => void;

const haversineDistanceKm = (latitudeOne: number, longitudeOne: number, latitudeTwo: number, longitudeTwo: number) => {
    const toRadians = (value: number) => value * Math.PI / 180;
    const latitudeDelta = toRadians(latitudeTwo - latitudeOne);
    const longitudeDelta = toRadians(longitudeTwo - longitudeOne);
    const a = Math.sin(latitudeDelta / 2) ** 2
        + Math.cos(toRadians(latitudeOne)) * Math.cos(toRadians(latitudeTwo)) * Math.sin(longitudeDelta / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

let activeTracker: {
    token: string;
    current: LocationPoint;
    target: {latitude: number; longitude: number};
    previous: LocationPoint | null;
    usingGps: boolean;
    watchId: number | null;
    intervalId: number;
    onUpdate: TrackerUpdate;
} | null = null;

const publishLocation = async (point: LocationPoint, source: string) => {
    if (!activeTracker) return;
    const tracker = activeTracker;
    const distanceKm = tracker.previous ? haversineDistanceKm(tracker.previous.latitude, tracker.previous.longitude, point.latitude, point.longitude) : 0;
    const elapsedHours = tracker.previous ? (point.timestamp - tracker.previous.timestamp) / 3_600_000 : 0;
    const speedKmh = elapsedHours > 0 ? distanceKm / elapsedHours : 0;
    tracker.previous = point;
    tracker.current = point;
    tracker.onUpdate(point, speedKmh, source);

    try {
        await fetch(`${BACKEND_API_URL}/api/deliveryPerson/location`, {
            method: "PATCH",
            headers: {"Content-Type": "application/json", Authorization: `Bearer ${tracker.token}`},
            body: JSON.stringify({current_lat: point.latitude, current_lon: point.longitude})
        });
    } catch {
        // Keep the tracker alive; the next location update retries the request.
    }
};

const startGps = () => {
    if (!activeTracker || !navigator.geolocation || activeTracker.watchId !== null) return;
    activeTracker.watchId = navigator.geolocation.watchPosition(
        (position) => {
            if (!activeTracker) return;
            activeTracker.usingGps = true;
            void publishLocation({
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                timestamp: position.timestamp
            }, "GPS active");
        },
        () => {
            if (activeTracker) activeTracker.usingGps = false;
        },
        {enableHighAccuracy: true, maximumAge: 10000, timeout: 15000}
    );
};

export const startLiveLocationTracking = (token: string, initial: LocationPoint, onUpdate: TrackerUpdate) => {
    if (activeTracker) {
        activeTracker.token = token;
        activeTracker.onUpdate = onUpdate;
        return;
    }
    activeTracker = {
        token,
        current: initial,
        target: {latitude: initial.latitude + 0.018, longitude: initial.longitude + 0.015},
        previous: null,
        usingGps: false,
        watchId: null,
        intervalId: window.setInterval(() => {
            if (!activeTracker || activeTracker.usingGps) return;
            const tracker = activeTracker;
            const distanceToTarget = haversineDistanceKm(tracker.current.latitude, tracker.current.longitude, tracker.target.latitude, tracker.target.longitude);
            if (distanceToTarget < 0.01) {
                tracker.target = {latitude: tracker.current.latitude + 0.012, longitude: tracker.current.longitude + 0.009};
                return;
            }
            const stepKm = SIMULATION_SPEED_KMH / 3600;
            const fraction = Math.min(stepKm / distanceToTarget, 1);
            void publishLocation({
                latitude: tracker.current.latitude + (tracker.target.latitude - tracker.current.latitude) * fraction,
                longitude: tracker.current.longitude + (tracker.target.longitude - tracker.current.longitude) * fraction,
                timestamp: Date.now()
            }, "Live simulation");
        }, LOCATION_UPDATE_INTERVAL_MS)
        , onUpdate
    };
    startGps();
};

export const updateLiveLocationTarget = (latitude: number, longitude: number) => {
    if (activeTracker) activeTracker.target = {latitude, longitude};
};

export const updateLiveLocationManually = (token: string, latitude: number, longitude: number, onUpdate: TrackerUpdate) => {
    if (!activeTracker) return;
    activeTracker.token = token;
    activeTracker.onUpdate = onUpdate;
    void publishLocation({latitude, longitude, timestamp: Date.now()}, "Manual location");
};
