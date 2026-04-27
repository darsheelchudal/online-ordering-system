import Button from "../../../components/ui/button/Button.tsx";
import {useEffect, useRef, useState} from "react";
import {useNavigate} from "react-router";
import {CategoryType} from "../../../types/category.ts";
import {SupplierType} from "../../../types/supplier.ts";
import {toast} from "react-hot-toast"

const CreateProduct = () => {
    const [categories, setCategories] = useState<CategoryType[]>([]);
    const [suppliers, setSuppliers] = useState<SupplierType[]>([]);
    const [submitting, setSubmitting] = useState(false);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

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

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file: File | undefined = e.target.files?.[0];
        if (file) {
            // create a temporary url that the browser can use as an image <src>
            const url: string = URL.createObjectURL(file);
            setPreviewImage(url);
        }
    }

    const handleRemoveImage = (e: React.MouseEvent<HTMLButtonElement>) => {
        // 1. Prevent the click from bubbling up to the <label>
        e.preventDefault();
        e.stopPropagation();

        // 2. Clear the state
        setPreviewImage(null);

        // 3. Reset the actual input value so you can re-upload the same file
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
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
                                    <option value="" hidden>Select Category</option>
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
                                    <option value="" hidden>Select Supplier</option>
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
                    <div className="mb-6">
                        {/* Container must be relative for the absolute button to work */}
                        <div className="relative flex items-center justify-center w-full">

                            {/* Remove Button - Only shows when an image exists */}
                            {previewImage && (
                                <button
                                    type="button"
                                    onClick={handleRemoveImage}
                                    className="absolute top-4 right-4 z-20 bg-red-600 text-white p-2 rounded-full hover:bg-red-700 shadow-lg transition-all focus:outline-none"
                                    aria-label="Remove image"
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="20"
                                        height="20"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M6 18L18 6M6 6l12 12"
                                        />
                                    </svg>
                                </button>
                            )}

                            <label
                                htmlFor="dropzone-file"
                                className="flex flex-col items-center justify-center w-full h-64 bg-neutral-secondary-medium border border-dashed border-default-strong rounded-base cursor-pointer hover:bg-neutral-tertiary-medium overflow-hidden transition-colors"
                            >
                                {previewImage ? (
                                    <img
                                        src={previewImage}
                                        alt="Preview"
                                        className="h-full w-full object-contain rounded-base p-2"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center justify-center text-body pt-5 pb-6">
                                        <svg
                                            className="w-8 h-8 mb-4"
                                            aria-hidden="true"
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                stroke="currentColor"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M15 17h3a3 3 0 0 0 0-6h-.025a5.56 5.56 0 0 0 .025-.5A5.5 5.5 0 0 0 7.207 9.021C7.137 9.017 7.071 9 7 9a4 4 0 1 0 0 8h2.167M12 19v-9m0 0-2 2m2-2 2 2"
                                            />
                                        </svg>
                                        <p className="mb-2 text-sm text-center">
                                            <span className="font-semibold">Click to upload</span> or drag and drop
                                        </p>
                                        <p className="text-xs text-center text-gray-500">
                                            SVG, PNG, JPG or GIF (MAX. 800x400px)
                                        </p>
                                    </div>
                                )}

                                <input
                                    ref={fileInputRef}
                                    id="dropzone-file"
                                    type="file"
                                    className="hidden"
                                    onChange={handleFileChange}
                                    accept="image/*"
                                />
                            </label>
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
                            {submitting ? "Submitting..." : "Save Product"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateProduct;