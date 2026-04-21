import Button from "../../../components/ui/button/Button.tsx";
import {useEffect, useState} from "react";
import {useNavigate} from "react-router";
import {CategoryType} from "../../../types/category.ts";
import {SupplierType} from "../../../types/supplier.ts";
import {toast} from "react-hot-toast"

const CreateProduct = () => {
    const [categories, setCategories] = useState<CategoryType[]>([]);
    const [suppliers, setSuppliers] = useState<SupplierType[]>([]);
    const [submitting, setSubmitting] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        fetch("http://localhost:8000/api/category")
            .then((response) => response.json())
            .then((data: CategoryType[]) => setCategories(data))
            .catch((err) => console.log((err as Error).message));

        fetch("http://localhost:8000/api/supplier")
            .then((response) => response.json())
            .then((data: SupplierType[]) => setSuppliers(data))
            .catch((err) => console.log((err as Error).message));
    }, []);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSubmitting(true);

        const formData = new FormData(e.currentTarget);

        const data = {
            name: formData.get("name"),
            price: formData.get("price"),
            stockQuantity: Number(formData.get("stockQuantity")),
            category_id: formData.get("category_id"),
            supplier_id: formData.get("supplier_id"),
            description: formData.get("description")
        };

        try {
            const response = await fetch("http://localhost:8000/api/product", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(data)
            });

            if (response.ok) {
                toast.success("Product created successfully.");
                navigate("/product");
            } else {
                toast.error("Product creation failed.");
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
                    Add New Product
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
                        Product Information
                    </h3>
                </div>

                <form onSubmit={handleSubmit} className="p-6.5">
                    <div className="mb-4.5 flex flex-col gap-6 xl:flex-row">
                        <div className="w-full xl:w-1/2">
                            <label className="mb-2.5 block text-black dark:text-white">
                                Product Name
                            </label>
                            <input
                                type="text"
                                name="name"
                                placeholder="Enter product name"
                                className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
                                required
                            />
                        </div>

                        <div className="w-full xl:w-1/4">
                            <label className="mb-2.5 block text-black dark:text-white">
                                Price
                            </label>
                            <input
                                type="text"
                                name="price"
                                placeholder="0.00"
                                className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
                                required
                            />
                        </div>

                        <div className="w-full xl:w-1/4">
                            <label className="mb-2.5 block text-black dark:text-white">
                                Stock Quantity
                            </label>
                            <input
                                type="number"
                                name="stockQuantity"
                                placeholder="0"
                                className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
                                required
                            />
                        </div>
                    </div>

                    <div className="mb-4.5 flex flex-col gap-6 xl:flex-row">
                        <div className="w-full xl:w-1/2">
                            <label className="mb-2.5 block text-black dark:text-white">
                                Category
                            </label>
                            <div className="relative z-20 bg-transparent dark:bg-form-input">
                                <select
                                    name="category_id"
                                    className="relative z-20 w-full appearance-none rounded border border-stroke bg-transparent py-3 px-5 outline-none transition focus:border-primary active:border-primary dark:border-form-strokedark dark:bg-form-input"
                                    required
                                >
                                    <option value="" disabled>Select Category</option>
                                    {categories.map((cat) => (
                                        <option key={cat.category_id} value={cat.category_id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="w-full xl:w-1/2">
                            <label className="mb-2.5 block text-black dark:text-white">
                                Supplier
                            </label>
                            <div className="relative z-20 bg-transparent dark:bg-form-input">
                                <select
                                    name="supplier_id"
                                    className="relative z-20 w-full appearance-none rounded border border-stroke bg-transparent py-3 px-5 outline-none transition focus:border-primary active:border-primary dark:border-form-strokedark dark:bg-form-input"
                                    required
                                >
                                    <option value="" disabled>Select Supplier</option>
                                    {suppliers.map((sup) => (
                                        <option key={sup.supplier_id} value={sup.supplier_id}>
                                            {sup.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="mb-6">
                        <label className="mb-2.5 block text-black dark:text-white">
                            Description
                        </label>
                        <textarea
                            rows={6}
                            name="description"
                            placeholder="Type product description"
                            className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-primary active:border-primary dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
                        ></textarea>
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
                            {submitting ? "Submitting..." : "Save Product"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateProduct;