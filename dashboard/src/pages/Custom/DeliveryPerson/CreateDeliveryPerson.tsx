import {useState} from "react";
import {useNavigate} from "react-router";
import {toast} from "react-hot-toast";
import Button from "../../../components/ui/button/Button.tsx";

const API_URL = "http://localhost:8000/api/deliveryPerson";

export default function CreateDeliveryPerson() {
    const navigate = useNavigate();
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSubmitting(true);
        const formData = new FormData(event.currentTarget);
        const data = {
            name: String(formData.get("name") || "").trim(),
            phone: String(formData.get("phone") || "").trim(),
            email: String(formData.get("email") || "").trim(),
            password: String(formData.get("password") || ""),
            vehicle_type: String(formData.get("vehicle_type") || "").trim(),
        };

        try {
            const token = localStorage.getItem("token");
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(data),
            });
            if (!response.ok) {
                const error = await response.json() as {message?: string};
                throw new Error(error.message || "Delivery person creation failed");
            }
            toast.success("Delivery person created successfully.");
            navigate("/delivery-persons");
        } catch (error) {
            toast.error((error as Error).message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="mx-auto max-w-270">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-title-md2 font-semibold text-black dark:text-white">Add Delivery Person</h2>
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
                            <input name="name" required placeholder="Enter full name" className="w-full rounded border-[1.5px] border-stroke bg-transparent px-5 py-3 font-medium outline-none focus:border-primary dark:border-form-strokedark dark:bg-form-input"/>
                        </div>
                        <div className="w-full xl:w-1/2">
                            <label className="mb-2.5 block text-black dark:text-white">Phone Number</label>
                            <input name="phone" required type="tel" placeholder="Enter phone number" className="w-full rounded border-[1.5px] border-stroke bg-transparent px-5 py-3 font-medium outline-none focus:border-primary dark:border-form-strokedark dark:bg-form-input"/>
                        </div>
                    </div>
                    <div className="mb-6 flex flex-col gap-6 xl:flex-row">
                        <div className="w-full xl:w-1/2">
                            <label className="mb-2.5 block text-black dark:text-white">Email</label>
                            <input name="email" required type="email" placeholder="Enter email" className="w-full rounded border-[1.5px] border-stroke bg-transparent px-5 py-3 font-medium outline-none focus:border-primary dark:border-form-strokedark dark:bg-form-input"/>
                        </div>
                        <div className="w-full xl:w-1/2">
                            <label className="mb-2.5 block text-black dark:text-white">Temporary Password</label>
                            <input name="password" required minLength={6} type="password" placeholder="At least 6 characters" className="w-full rounded border-[1.5px] border-stroke bg-transparent px-5 py-3 font-medium outline-none focus:border-primary dark:border-form-strokedark dark:bg-form-input"/>
                        </div>
                    </div>
                    <div className="mb-6">
                        <label className="mb-2.5 block text-black dark:text-white">Vehicle Type</label>
                        <input name="vehicle_type" placeholder="Bike, car, van..." className="w-full rounded border-[1.5px] border-stroke bg-transparent px-5 py-3 font-medium outline-none focus:border-primary dark:border-form-strokedark dark:bg-form-input"/>
                    </div>
                    <div className="flex justify-end gap-4.5">
                        <button type="button" onClick={() => navigate(-1)} className="rounded border border-stroke px-6 py-2 font-medium text-black hover:shadow-1 dark:border-strokedark dark:text-white">Cancel</button>
                        <Button variant="primary" disabled={submitting}>{submitting ? "Creating..." : "Create Delivery Person"}</Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
