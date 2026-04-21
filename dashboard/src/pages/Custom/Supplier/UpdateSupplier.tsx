import {useNavigate, useParams} from "react-router";
import Button from "../../../components/ui/button/Button.tsx";
import {useEffect, useState} from "react";
import {toast} from "react-hot-toast";
import {SupplierType} from "../../../types/supplier.ts";

const UpdateSupplier = () => {
    const params = useParams();
    const supplier_id: number = Number(params.id);

    const navigate = useNavigate();

    const [supplier, setSupplier] = useState<SupplierType>();

    const [submitting, setSubmitting] = useState(false);


    useEffect(() => {
        fetch(`http://localhost:8000/api/supplier/${supplier_id}`)
            .then((response) => response.json())
            .then((data) => setSupplier(data))
            .catch((err) => console.log((err as Error).message));

    }, []);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const {name, value} = e.target;


        setSupplier((prevState) => {
            if (!prevState) {
                return prevState;
            }

            return {...prevState, [name]: value};
        })
    }


    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSubmitting(true);

        if (!supplier) {
            return;
        }


        const {created_at, updated_at, ...supplierData} = supplier;


        try {
            const response = await fetch(`http://localhost:8000/api/supplier/${supplier_id}`, {
                method: "PATCH",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(supplierData)
            })

            if (response.ok) {
                toast.success("Supplier Updated Successfully");
                navigate("/supplier");
            } else {
                toast.error("Supplier update failed. ");
            }
        } catch (err) {
            console.log((err as Error).message);
        } finally {
            setSubmitting(false);
        }
    }


    return (
        <>
            <div className="mx-auto max-w-270">

                {/* Header */}
                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="text-title-md2 font-semibold text-black dark:text-white">
                        Update Supplier
                    </h2>
                    <button className="text-primary hover:underline" onClick={() => navigate(-1)}>
                        &larr; Back to List
                    </button>
                </div>

                {/* Form Card */}
                <div
                    className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">

                    <div className="border-b border-stroke py-4 px-6.5 dark:border-strokedark">
                        <h3 className="font-medium text-black dark:text-white">
                            Supplier Information
                        </h3>
                    </div>

                    <form className="p-6.5" onSubmit={handleSubmit}>

                        <div className="mb-4.5 flex flex-col gap-6 xl:flex-row">
                            <div className="w-full xl:w-1/2">
                                <label className="mb-2.5 block text-black dark:text-white">
                                    Supplier Name
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Enter supplier name"
                                    value={supplier?.name}
                                    onChange={handleChange}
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
                                    value={supplier?.email}
                                    onChange={handleChange}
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
                                    value={supplier?.phone}
                                    onChange={handleChange}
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
                                    value={supplier?.address}
                                    onChange={handleChange}
                                    className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
                                    required
                                />
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="flex justify-end gap-4.5">
                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                                className="flex justify-center rounded border border-stroke py-2 px-6 font-medium text-black hover:shadow-1"
                            >
                                Cancel
                            </button>

                            <Button
                                variant="primary"
                                className="flex justify-center rounded bg-primary py-2 px-6 font-medium text-gray hover:bg-opacity-90"
                            >
                                {submitting ? "Updating..." : "Update Supplier"}
                            </Button>
                        </div>

                    </form>
                </div>
            </div>

        </>
    )
}
export default UpdateSupplier
