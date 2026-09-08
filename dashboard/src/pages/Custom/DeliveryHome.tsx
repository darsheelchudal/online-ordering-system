import {useEffect, useRef, useState} from "react";
import {useNavigate} from "react-router";
import {BACKEND_API_URL} from "../../config/config";
import LiveLocationMap from "../../components/common/LiveLocationMap";
import AssignedTripMap from "../../components/common/AssignedTripMap";
import {haversineDistanceKm} from "../../utils/geo";
import {startLiveLocationTracking, updateLiveLocationManually, updateLiveLocationTarget} from "../../services/liveLocationTracker";

interface DeliveryOrder {
    order_id: number;
    customer_name: string;
    customer_phone?: string;
    delivery_address: string;
    total_amount: number;
    payment_type: string;
    payment_status: string;
    status: string;
    delivery_lat?: number | null;
    delivery_lon?: number | null;
}

const INITIAL_LATITUDE = 27.7172;
const INITIAL_LONGITUDE = 85.3240;

export default function DeliveryHome() {
    const navigate = useNavigate();
    const deliveryPerson = JSON.parse(localStorage.getItem("deliveryPerson") || "{}") as {
        name?: string;
        email?: string;
        phone?: string;
        status?: string;
    };
    const [orders, setOrders] = useState<DeliveryOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [gpsStatus, setGpsStatus] = useState("GPS not started");
    const [speedKmh, setSpeedKmh] = useState(0);
    const mountedRef = useRef(true);
    const [latitude, setLatitude] = useState(String(INITIAL_LATITUDE));
    const [longitude, setLongitude] = useState(String(INITIAL_LONGITUDE));
    const [trackingMode, setTrackingMode] = useState("Starting GPS...");
    const token = localStorage.getItem("token");
    const nextStatus: Record<string, string> = {
        assigned: "accepted",
        accepted: "out_for_delivery",
        out_for_delivery: "delivered"
    };
    
    useEffect(() => {
        const loadOrders = async () => {
            const response = await fetch(`${BACKEND_API_URL}/api/orders/delivery/mine`, {headers: {Authorization: `Bearer ${token}`}});
            if (response.ok) {
                const nextOrders = await response.json() as DeliveryOrder[];
                setOrders(nextOrders);
                const destination = nextOrders.find(order => order.delivery_lat != null && order.delivery_lon != null);
                if (destination) updateLiveLocationTarget(Number(destination.delivery_lat), Number(destination.delivery_lon));
            }
            setLoading(false);
        };
        void loadOrders();
        const interval = window.setInterval(() => void loadOrders(), 15000);
        return () => window.clearInterval(interval);
    }, [token]);
    
    useEffect(() => {
        mountedRef.current = true;
        startLiveLocationTracking(token || "", {latitude: INITIAL_LATITUDE, longitude: INITIAL_LONGITUDE, timestamp: Date.now()}, (point, speed, source) => {
            if (!mountedRef.current) return;
            setLatitude(point.latitude.toFixed(6));
            setLongitude(point.longitude.toFixed(6));
            setSpeedKmh(speed);
            setTrackingMode(source === "GPS active" ? "GPS active" : "Simulation fallback");
            setGpsStatus(`${source}: ${point.latitude.toFixed(5)}, ${point.longitude.toFixed(5)}`);
        });
        return () => { mountedRef.current = false; };
    }, [token]);

    const updateManualLocation = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const nextLatitude = Number(latitude);
        const nextLongitude = Number(longitude);
        if (!Number.isFinite(nextLatitude) || nextLatitude < -90 || nextLatitude > 90 || !Number.isFinite(nextLongitude) || nextLongitude < -180 || nextLongitude > 180) {
            setGpsStatus("Enter valid latitude and longitude values");
            return;
        }
        updateLiveLocationManually(token || "", nextLatitude, nextLongitude, (point, speed, source) => {
            if (!mountedRef.current) return;
            setLatitude(point.latitude.toFixed(6));
            setLongitude(point.longitude.toFixed(6));
            setSpeedKmh(speed);
            setGpsStatus(`${source}: ${point.latitude.toFixed(5)}, ${point.longitude.toFixed(5)}`);
        });
    };

    const updateStatus = async (orderId: number, status: string) => {
        const response = await fetch(`${BACKEND_API_URL}/api/orders/${orderId}/status`, {
            method: "PATCH",
            headers: {"Content-Type": "application/json", Authorization: `Bearer ${token}`},
            body: JSON.stringify({status})
        });
        const result = await response.json();
        if (!response.ok) {
            setMessage(result.message || "Unable to update order.");
            return;
        }
        setOrders(current => current.map(order => order.order_id === orderId ? {...order, status} : order));
    };

    const acceptTrip = (order: DeliveryOrder) => {
        if (order.delivery_lat == null || order.delivery_lon == null) {
            setMessage("This trip does not have a valid customer location.");
            return;
        }
        const directionsUrl = `https://www.google.com/maps/dir/?api=1&origin=${mapLatitude},${mapLongitude}&destination=${Number(order.delivery_lat)},${Number(order.delivery_lon)}&travelmode=driving`;
        window.open(directionsUrl, "_blank", "noopener,noreferrer");
        void updateStatus(order.order_id, "accepted");
    };
    
    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("deliveryPerson");
        navigate("/signin");
    };

    const mapLatitude = Number(latitude);
    const mapLongitude = Number(longitude);
    
    return (
        <main className="min-h-screen bg-gray-50 px-6 py-10 dark:bg-gray-900">
            <div className="mx-auto max-w-5xl">
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-brand-500">Delivery workspace</p>
                        <h1 className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">Welcome, {deliveryPerson.name || "Delivery Person"}</h1>
                    </div>
                    <button onClick={logout} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 dark:border-gray-700 dark:text-gray-200">Sign out</button>
                </div>
                <section className="mb-6 grid gap-6 md:grid-cols-3">
                    <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-800"><p className="text-sm text-gray-500">Availability</p><p className="mt-2 text-xl font-semibold capitalize text-gray-900 dark:text-white">{deliveryPerson.status || "available"}</p></div>
                    <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-800"><p className="text-sm text-gray-500">Phone</p><p className="mt-2 text-xl font-semibold text-gray-900 dark:text-white">{deliveryPerson.phone || "Not set"}</p></div>
                    <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-800"><p className="text-sm text-gray-500">Speed</p><p className="mt-2 text-xl font-semibold text-gray-900 dark:text-white">{speedKmh.toFixed(1)} km/h</p></div>
                </section>
                <section className="mb-6 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-800">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Location controls</h2>
                            <p className="mt-1 text-sm text-gray-500">{trackingMode} · {gpsStatus}</p>
                        </div>
                        <span className="rounded-lg bg-green-100 px-4 py-2 text-sm font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-300">Live tracking</span>
                    </div>
                    <form onSubmit={(event) => void updateManualLocation(event)} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                        <input value={latitude} onChange={(event) => setLatitude(event.target.value)} aria-label="Latitude" placeholder="Latitude" className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white" />
                        <input value={longitude} onChange={(event) => setLongitude(event.target.value)} aria-label="Longitude" placeholder="Longitude" className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white" />
                        <button type="submit" className="rounded-lg border border-brand-500 px-4 py-2 text-sm font-medium text-brand-600 hover:bg-brand-50 dark:text-brand-400">Update Location</button>
                    </form>
                </section>
                {Number.isFinite(mapLatitude) && Number.isFinite(mapLongitude) && (
                    <section className="mb-6 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-800">
                        <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Live location map</h2>
                        <LiveLocationMap latitude={mapLatitude} longitude={mapLongitude}/>
                    </section>
                )}
                <section className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-800">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Assigned orders</h2>
                    {message && <p className="mt-3 text-sm text-red-600">{message}</p>}
                    {loading ? <p className="mt-4 text-sm text-gray-500">Loading orders...</p> : orders.length === 0 ? <p className="mt-4 text-sm text-gray-500">No assigned orders.</p> : <div className="mt-4 space-y-4">{orders.map(order => <article key={order.order_id} className="rounded-lg border border-gray-200 p-4 dark:border-gray-700"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold text-gray-900 dark:text-white">Order #{order.order_id}</h3><p className="text-sm text-gray-600 dark:text-gray-300">{order.customer_name} · {order.customer_phone || "No phone"}</p><p className="mt-2 text-sm text-gray-500">{order.delivery_address}</p><p className="mt-2 text-xs text-gray-500">Destination: {order.delivery_lat != null && order.delivery_lon != null ? `${order.delivery_lat}, ${order.delivery_lon}` : "Unavailable"}</p></div><div className="text-right"><p className="font-semibold text-brand-600">Rs. {Number(order.total_amount).toFixed(2)}</p><p className="text-sm capitalize text-gray-500">{order.payment_type.replace(/_/g, " ")} · {order.payment_status}</p><p className="mt-1 text-sm font-medium capitalize text-gray-700 dark:text-gray-200">{order.status.replace(/_/g, " ")}</p></div></div>{order.status === "assigned" && order.delivery_lat != null && order.delivery_lon != null && <div className="mt-4"><AssignedTripMap rider={[mapLatitude, mapLongitude]} riderName={deliveryPerson.name || "Delivery person"} customer={[Number(order.delivery_lat), Number(order.delivery_lon)]} customerName={order.customer_name || "Customer"}/><p className="mt-2 text-xs text-gray-500">Distance: {haversineDistanceKm(mapLatitude, mapLongitude, Number(order.delivery_lat), Number(order.delivery_lon)).toFixed(2)} km</p></div>}{order.status === "assigned" ? <div className="mt-4 flex gap-3"><button onClick={() => acceptTrip(order)} className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700">Accept trip</button><button onClick={() => void updateStatus(order.order_id, "rejected")} className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50">Reject trip</button></div> : nextStatus[order.status] && <button onClick={() => void updateStatus(order.order_id, nextStatus[order.status])} className="mt-4 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">{nextStatus[order.status].replace(/_/g, " ")}</button>}</article>)}</div>}
                </section>
            </div>
        </main>
    );

}
