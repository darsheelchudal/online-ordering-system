import Button from "../../../components/ui/button/Button.tsx";
import {useState} from "react";
import {useNavigate} from "react-router";
import {toast} from "react-hot-toast"

const CreateSupplier = () => {
    const [submitting, setSubmitting] = useState(false);

    const navigate = useNavigate();


    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSubmitting(true);

        const formData = new FormData(e.currentTarget);

        const data = {
            name: formData.get("name"),
            email: formData.get("email"),
            phone: formData.get("phone"),
            address: formData.get("address"),
        };

        try {
            const response = await fetch("http://localhost:8000/api/supplier", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(data)
            });

            if (response.ok) {
                toast.success("Supplier created successfully.");
                navigate("/supplier");
            } else {
                toast.error("Supplier creation failed.");
            }
        } catch (err) {
            console.log((err as Error).message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="mx-auto max-w-270">
            {/* Breadcrumb/Header area */}
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-title-md2 font-semibold text-black dark:text-white">
                    Add New Supplier
                </h2>
                <button
                    onClick={() => navigate(-1)}
                    className="text-primary hover:underline"
                >
                    &larr; Back to List
                </button>
            </div>

            {/* Main Form Card */}
            <div
                className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
                <div className="border-b border-stroke py-4 px-6.5 dark:border-strokedark">
                    <h3 className="font-medium text-black dark:text-white">
                        Supplier Information
                    </h3>
                </div>

                <form onSubmit={handleSubmit} className="p-6.5">
                    <div className="mb-4.5 flex flex-col gap-6 xl:flex-row">
                        <div className="w-full xl:w-1/2">
                            <label className="mb-2.5 block text-black dark:text-white">
                                Supplier Name
                            </label>
                            <input
                                type="text"
                                name="name"
                                placeholder="Enter supplier name"
                                className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
                                required
                            />
                        </div>
                        <div className="w-full xl:w-1/2">
                            <label className="mb-2.5 block text-black dark:text-white">
                                Email
                            </label>
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter email"
                                className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
                                required
                            />
                        </div>
                    </div>

                    <div className="mb-4.5 flex flex-col gap-6 xl:flex-row">
                    <div className="w-full xl:w-1/2">
                        <label className="mb-2.5 block text-black dark:text-white">
                            Phone Number
                        </label>
                        <input
                            type="tel"
                            name="phone"
                            placeholder="Enter phone number"
                            className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
                            required
                        />
                    </div>
                    <div className="w-full xl:w-1/2">
                        <label className="mb-2.5 block text-black dark:text-white">
                            Address
                        </label>
                        <input
                            type="text"
                            name="address"
                            placeholder="Type supplier address"
                            className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
                            required
                        />
                    </div>
                    </div>

                    <div className="flex justify-end gap-4.5">
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="flex justify-center rounded border border-stroke py-2 px-6 font-medium text-black hover:shadow-1 dark:border-strokedark dark:text-white"
                        >
                            Cancel
                        </button>
                        <Button
                            variant="primary"
                            className="flex justify-center rounded bg-primary py-2 px-6 font-medium text-gray hover:bg-opacity-90"
                            disabled={submitting}
                        >
                            {submitting ? "Submitting..." : "Save Supplier"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateSupplier;