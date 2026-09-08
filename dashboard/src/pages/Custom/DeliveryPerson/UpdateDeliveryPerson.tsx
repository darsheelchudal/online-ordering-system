import {useEffect, useState} from "react";
import {useNavigate, useParams} from "react-router";
import {toast} from "react-hot-toast";
import Button from "../../../components/ui/button/Button.tsx";
import type {DeliveryPersonType} from "../../../types/deliveryPerson.ts";

const API_URL = "http://localhost:8000/api/deliveryPerson";

export default function UpdateDeliveryPerson() {
    const {id} = useParams();
    const navigate = useNavigate();
    const [deliveryPerson, setDeliveryPerson] = useState<DeliveryPersonType | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const loadDeliveryPerson = async () => {
            try {
                const token = localStorage.getItem("token");
                const response = await fetch(`${API_URL}/${id}`, {
                    headers: {Authorization: `Bearer ${token}`},
                });
                if (!response.ok) throw new Error("Failed to load delivery person");
                setDeliveryPerson(await response.json() as DeliveryPersonType);
            } catch (error) {
                toast.error((error as Error).message);
            } finally {
                setLoading(false);
            }
        };
        void loadDeliveryPerson();
    }, [id]);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const {name, value} = event.target;
        setDeliveryPerson((current) => current ? {...current, [name]: value} : current);
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!deliveryPerson || !id) return;
        setSubmitting(true);
        try {
            const token = localStorage.getItem("token");
            const response = await fetch(`${API_URL}/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name: deliveryPerson.name.trim(),
                    phone: deliveryPerson.phone.trim(),
                    status: deliveryPerson.status,
                    email: deliveryPerson.email.trim(),
                    vehicle_type: deliveryPerson.vehicle_type?.trim() || "van",
                }),
            });
            if (!response.ok) {
                const error = await response.json() as {message?: string};
                throw new Error(error.message || "Delivery person update failed");
            }
            toast.success("Delivery person updated successfully.");
            navigate("/delivery-persons");
        } catch (error) {
            toast.error((error as Error).message);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="p-10 text-center">Loading delivery person...</div>;
    if (!deliveryPerson) return <div className="p-10 text-center">Delivery person not found.</div>;

    return (
        <div className="mx-auto max-w-270">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-title-md2 font-semibold text-black dark:text-white">Edit Delivery Person</h2>
                <button type="button" onClick={() => navigate(-1)} className="text-primary hover:underline">&larr; Back to List</button>
            </div>
            <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
                <div className="border-b border-stroke px-6.5 py-4 dark:border-strokedark">
                    <h3 className="font-medium text-black dark:text-white">Delivery Person Information</h3>
                </div>
                <form onSubmit={handleSubmit} className="p-6.5">
                    <div className="mb-4.5 flex flex-col gap-6 xl:flex-row">
                        <div className="w-full xl:w-1/2">
                            <label className="mb-2.5 block text-black dark:text-white">Full Name</label>
                            <input name="name" value={deliveryPerson.name} onChange={handleChange} required className="w-full rounded border-[1.5px] border-stroke bg-transparent px-5 py-3 font-medium outline-none focus:border-primary dark:border-form-strokedark dark:bg-form-input"/>
                        </div>
                        <div className="w-full xl:w-1/2">
                            <label className="mb-2.5 block text-black dark:text-white">Phone Number</label>
                            <input name="phone" value={deliveryPerson.phone} onChange={handleChange} required type="tel" className="w-full rounded border-[1.5px] border-stroke bg-transparent px-5 py-3 font-medium outline-none focus:border-primary dark:border-form-strokedark dark:bg-form-input"/>
                        </div>
                    </div>
                    <div className="mb-6 flex flex-col gap-6 xl:flex-row">
                        <div className="w-full xl:w-1/2">
                            <label className="mb-2.5 block text-black dark:text-white">Email</label>
                            <input value={deliveryPerson.email} disabled className="w-full cursor-not-allowed rounded border-[1.5px] border-stroke bg-gray-100 px-5 py-3 font-medium dark:border-form-strokedark dark:bg-form-input"/>
                        </div>
                        <div className="w-full xl:w-1/2">
                            <label className="mb-2.5 block text-black dark:text-white">Status</label>
                            <select name="status" value={deliveryPerson.status.toLowerCase() === "inactive" ? "inactive" : "available"} onChange={handleChange} className="w-full rounded border-[1.5px] border-stroke bg-transparent px-5 py-3 font-medium outline-none focus:border-primary dark:border-form-strokedark dark:bg-form-input">
                                <option value="available">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>
                    </div>
                    <div className="mb-6 flex flex-col gap-6 xl:flex-row">
                        <div className="w-full xl:w-1/2">
                            <label className="mb-2.5 block text-black dark:text-white">Vehicle Type</label>
                            <input name="vehicle_type" value={deliveryPerson.vehicle_type || ""} onChange={handleChange} placeholder="Bike, car, van..." className="w-full rounded border-[1.5px] border-stroke bg-transparent px-5 py-3 font-medium outline-none focus:border-primary dark:border-form-strokedark dark:bg-form-input"/>
                        </div>
                        <div className="w-full xl:w-1/2">
                            <label className="mb-2.5 block text-black dark:text-white">Current Location</label>
                            <p className="rounded border border-stroke px-5 py-3 text-sm text-gray-600 dark:border-strokedark dark:text-gray-300">
                                {deliveryPerson.current_lat != null && deliveryPerson.current_lon != null ? `${deliveryPerson.current_lat}, ${deliveryPerson.current_lon}` : "Location unavailable"}
                            </p>
                        </div>
                    </div>
                    <div className="flex justify-end gap-4.5">
                        <button type="button" onClick={() => navigate(-1)} className="rounded border border-stroke px-6 py-2 font-medium text-black hover:shadow-1 dark:border-strokedark dark:text-white">Cancel</button>
                        <Button variant="primary" disabled={submitting}>{submitting ? "Updating..." : "Update Delivery Person"}</Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
