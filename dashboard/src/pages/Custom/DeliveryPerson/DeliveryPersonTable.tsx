import {useEffect, useState} from "react";
import {Link} from "react-router";
import {FaEdit} from "react-icons/fa";
import {MdCreateNewFolder, MdDelete} from "react-icons/md";
import {toast} from "react-hot-toast";
import Button from "../../../components/ui/button/Button.tsx";
import type {DeliveryPersonType} from "../../../types/deliveryPerson.ts";

const API_URL = "http://localhost:8000/api/deliveryPerson";
const LOCATION_REFRESH_INTERVAL_MS = 2000;

const isActive = (status: string) => status.toLowerCase() !== "inactive";

export default function DeliveryPersonTable() {
    const [deliveryPeople, setDeliveryPeople] = useState<DeliveryPersonType[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<number | null>(null);

    useEffect(() => {
        const loadDeliveryPeople = async () => {
            try {
                const token = localStorage.getItem("token");
                const response = await fetch(API_URL, {
                    headers: {Authorization: `Bearer ${token}`},
                });
                if (!response.ok) throw new Error("Failed to load delivery persons");
                setDeliveryPeople(await response.json() as DeliveryPersonType[]);
            } catch (error) {
                toast.error((error as Error).message);
            } finally {
                setLoading(false);
            }
        };

        void loadDeliveryPeople();
        const refreshInterval = window.setInterval(() => void loadDeliveryPeople(), LOCATION_REFRESH_INTERVAL_MS);
        return () => window.clearInterval(refreshInterval);
    }, []);

    const handleStatusToggle = async (deliveryPerson: DeliveryPersonType) => {
        const nextStatus = isActive(deliveryPerson.status) ? "inactive" : "available";
        setActionLoading(deliveryPerson.deliveryperson_id);
        try {
            const token = localStorage.getItem("token");
            const response = await fetch(`${API_URL}/${deliveryPerson.deliveryperson_id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name: deliveryPerson.name,
                    phone: deliveryPerson.phone,
                    email: deliveryPerson.email,
                    vehicle_type: deliveryPerson.vehicle_type || "van",
                    status: nextStatus,
                }),
            });
            if (!response.ok) throw new Error("Failed to update delivery person status");
            const result = await response.json() as {data: DeliveryPersonType};
            setDeliveryPeople((current) => current.map((person) =>
                person.deliveryperson_id === deliveryPerson.deliveryperson_id ? result.data : person
            ));
            toast.success(`Delivery person ${nextStatus === "inactive" ? "deactivated" : "activated"}.`);
        } catch (error) {
            toast.error((error as Error).message);
        } finally {
            setActionLoading(null);
        }
    };

    const handleDelete = async (deliveryPerson: DeliveryPersonType) => {
        if (!window.confirm(`Delete delivery person "${deliveryPerson.name}"? This cannot be undone.`)) return;

        setActionLoading(deliveryPerson.deliveryperson_id);
        try {
            const token = localStorage.getItem("token");
            const response = await fetch(`${API_URL}/${deliveryPerson.deliveryperson_id}`, {
                method: "DELETE",
                headers: {Authorization: `Bearer ${token}`},
            });
            const result = await response.json() as {message?: string};
            if (!response.ok) throw new Error(result.message || "Failed to delete delivery person");

            setDeliveryPeople((current) => current.filter((person) =>
                person.deliveryperson_id !== deliveryPerson.deliveryperson_id
            ));
            toast.success("Delivery person deleted successfully.");
        } catch (error) {
            toast.error((error as Error).message);
        } finally {
            setActionLoading(null);
        }
    };

    if (loading) {
        return <div className="p-10 text-center">Loading delivery persons...</div>;
    }

    return (
        <div>
            <div className="mb-4 flex justify-end">
                <Link to="/createDeliveryPerson">
                    <Button size="sm" variant="primary" className="rounded-3xl">
                        Add Delivery Person <MdCreateNewFolder size={20}/>
                    </Button>
                </Link>
            </div>
            <div className="relative overflow-x-auto rounded-base border border-default bg-neutral-primary-soft shadow-xs">
                <table className="w-full text-left text-sm text-body">
                    <thead className="border-b border-default-medium bg-neutral-secondary-medium text-sm">
                    <tr>
                        <th className="px-6 py-3 font-medium">ID</th>
                        <th className="px-6 py-3 font-medium">Name</th>
                        <th className="px-6 py-3 font-medium">Email</th>
                        <th className="px-6 py-3 font-medium">Phone</th>
                        <th className="px-6 py-3 font-medium">Vehicle</th>
                        <th className="px-6 py-3 font-medium">Status</th>
                        <th className="px-6 py-3 font-medium">Current Location</th>
                        <th className="px-6 py-3 font-medium">Created</th>
                        <th className="px-6 py-3 font-medium">Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {deliveryPeople.map((person) => {
                        const active = isActive(person.status);
                        return (
                            <tr key={person.deliveryperson_id} className="border-b border-default bg-neutral-primary-soft hover:bg-neutral-secondary-medium">
                                <td className="p-4">{person.deliveryperson_id}</td>
                                <td className="px-6 py-4 font-semibold text-heading">{person.name}</td>
                                <td className="px-6 py-4">{person.email}</td>
                                <td className="px-6 py-4">{person.phone}</td>
                                <td className="px-6 py-4">{person.vehicle_type || "Not set"}</td>
                                <td className="px-6 py-4">
                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                                        {active ? "Active" : "Inactive"}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-xs text-gray-600">
                                    {person.current_lat != null && person.current_lon != null ? `${person.current_lat}, ${person.current_lon}` : "Location unavailable"}
                                </td>
                                <td className="px-6 py-4">{new Date(person.created_at).toLocaleDateString()}</td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-4">
                                        <Link to={`/updateDeliveryPerson/${person.deliveryperson_id}`} title="Edit delivery person">
                                            <FaEdit size={18} className="cursor-pointer text-blue-500"/>
                                        </Link>
                                        <button
                                            type="button"
                                            disabled={actionLoading === person.deliveryperson_id}
                                            onClick={() => void handleStatusToggle(person)}
                                            className={`text-xs font-semibold hover:underline disabled:opacity-50 ${active ? "text-red-600" : "text-green-600"}`}
                                        >
                                            {actionLoading === person.deliveryperson_id ? "Saving..." : active ? "Deactivate" : "Activate"}
                                        </button>
                                        <button
                                            type="button"
                                            disabled={actionLoading === person.deliveryperson_id}
                                            onClick={() => void handleDelete(person)}
                                            title="Delete delivery person"
                                            className="text-red-600 hover:text-red-800 disabled:opacity-50"
                                        >
                                            <MdDelete size={20}/>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                    </tbody>
                </table>
                {deliveryPeople.length === 0 && <p className="p-8 text-center text-gray-500">No delivery persons found.</p>}
            </div>
        </div>
    );
}
