import {useNavigate, useParams} from "react-router";
import Button from "../../../components/ui/button/Button.tsx";
import {useEffect, useRef, useState} from "react";
import {ProductType} from "../../../types/product.ts";
import {CategoryType} from "../../../types/category.ts";
import {SupplierType} from "../../../types/supplier.ts";
import {toast} from "react-hot-toast";
import {API_URL} from "../../../config/config.ts";

const UpdateProduct = () => {
    const params = useParams();
    const product_id: number = Number(params.id);

    const navigate = useNavigate();

    const [product, setProduct] = useState<ProductType>();
    const [categories, setCategories] = useState<CategoryType[]>([]);
    const [suppliers, setSuppliers] = useState<SupplierType[]>([]);
    const [submitting, setSubmitting] = useState(false);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);


    useEffect(() => {
        fetch(`http://localhost:8000/api/product/${product_id}`)
            .then((response) => response.json())
            .then((data) => {
                setProduct(data);
                // Initialize the preview with the existing server image
                if (data.image_url) {
                    setPreviewImage(`${API_URL}${data.image_url}`);
                }
            })
            .catch((err) => console.log((err as Error).message));

        fetch("http://localhost:8000/api/category")
            .then((response) => response.json())
            .then((data) => setCategories(data))
            .catch((err) => console.log((err as Error).message));

        fetch("http://localhost:8000/api/supplier")
            .then((response) => response.json())
            .then((data) => setSuppliers(data))
            .catch((err) => console.log((err as Error).message));
    }, [product_id]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const {name, value} = e.target;

        setProduct((prevState) => {
            if (!prevState) {
                return prevState;
            }

            return {...prevState, [name]: value};
        })
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setPreviewImage(URL.createObjectURL(file));
        }
    };

    const handleRemove = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setPreviewImage(null);
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSubmitting(true);

        if (!product) {
            return;
        }

        // Using FormData to handle the file upload
        const formData = new FormData();
        formData.append("name", product.name);
        formData.append("price", String(product.price));
        formData.append("stockquantity", String(product.stockquantity));
        formData.append("category_id", String(product.category_id));
        formData.append("supplier_id", String(product.supplier_id));
        formData.append("description", product.description || "");

        // Handle Image field
        if (selectedFile) {
            // Append the key name your Multer backend expects (e.g., "image" or "product_image")
            formData.append("image_url", selectedFile);
        } else if (!previewImage) {
            // Logic if you want to tell the backend the image was deleted
            formData.append("image_deleted", "true");
        }

        try {
            const response = await fetch(`http://localhost:8000/api/product/${product_id}`, {
                method: "PATCH",
                body: formData
            })

            if (response.ok) {
                toast.success("Product Updated Successfully");
                navigate("/product");
            } else {
                toast.error("Product update failed.");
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

                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="text-title-md2 font-semibold text-black dark:text-white">
                        Update Product
                    </h2>
                    <button className="text-primary hover:underline" onClick={() => navigate(-1)}>
                        &larr; Back to List
                    </button>
                </div>

                <div
                    className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">

                    <div className="border-b border-stroke py-4 px-6.5 dark:border-strokedark">
                        <h3 className="font-medium text-black dark:text-white">
                            Product Information
                        </h3>
                    </div>

                    <form className="p-6.5" onSubmit={handleSubmit}>

                        <div className="mb-4.5 flex flex-col gap-6 xl:flex-row">

                            <div className="w-full xl:w-1/2">
                                <label className="mb-2.5 block text-black dark:text-white">
                                    Product Name
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none focus:border-primary"
                                    value={product?.name || ""}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="w-full xl:w-1/4">
                                <label className="mb-2.5 block text-black dark:text-white">
                                    Price
                                </label>
                                <input
                                    type="text"
                                    name="price"
                                    className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none focus:border-primary"
                                    value={product?.price || ""}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="w-full xl:w-1/4">
                                <label className="mb-2.5 block text-black dark:text-white">
                                    Stock Quantity
                                </label>
                                <input
                                    type="text"
                                    name="stockquantity"
                                    className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none focus:border-primary"
                                    value={product?.stockquantity || ""}
                                    onChange={handleChange}
                                />
                            </div>

                        </div>

                        <div className="mb-4.5 flex flex-col gap-6 xl:flex-row">

                            <div className="w-full xl:w-1/2">
                                <label className="mb-2.5 block text-black dark:text-white">
                                    Category
                                </label>
                                <select
                                    name="category_id"
                                    className="w-full rounded border border-stroke bg-transparent py-3 px-5 outline-none focus:border-primary"
                                    onChange={handleChange}
                                    value={product?.category_id || ""}
                                >
                                    <option value="" disabled>Select Category</option>
                                    {
                                        categories.map((category: CategoryType) => (
                                            <option key={category?.category_id}
                                                    value={category?.category_id}>{category?.name}</option>
                                        ))
                                    }
                                </select>
                            </div>

                            <div className="w-full xl:w-1/2">
                                <label className="mb-2.5 block text-black dark:text-white">
                                    Supplier
                                </label>
                                <select
                                    name="supplier_id"
                                    className="w-full rounded border border-stroke bg-transparent py-3 px-5 outline-none focus:border-primary"
                                    onChange={handleChange}
                                    value={product?.supplier_id || ""}
                                >
                                    <option value="" disabled>Select Supplier</option>
                                    {
                                        suppliers.map((supplier: SupplierType) => (
                                                <option key={supplier?.supplier_id}
                                                        value={supplier?.supplier_id}>{supplier?.name}</option>
                                            )
                                        )
                                    }
                                </select>
                            </div>

                        </div>

                        <div className="mb-6">
                            <label className="mb-2.5 block text-black dark:text-white">
                                Description
                            </label>
                            <textarea
                                rows={6}
                                name="description"
                                className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none focus:border-primary"
                                value={product?.description || ""}
                                onChange={handleChange}
                            ></textarea>
                        </div>

                        <div className="mb-6">
                            <div className="relative flex items-center justify-center w-full">

                                {previewImage && (
                                    <button
                                        type="button"
                                        onClick={handleRemove}
                                        className="absolute top-4 right-4 z-20 bg-red-600 text-white p-2 rounded-full hover:bg-red-700 shadow-lg transition-all"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none"
                                             viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                                  d="M6 18L18 6M6 6l12 12"/>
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
                                            <svg className="w-8 h-8 mb-4" aria-hidden="true"
                                                 xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none"
                                                 viewBox="0 0 24 24">
                                                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"
                                                      strokeWidth="2"
                                                      d="M15 17h3a3 3 0 0 0 0-6h-.025a5.56 5.56 0 0 0 .025-.5A5.5 5.5 0 0 0 7.207 9.021C7.137 9.017 7.071 9 7 9a4 4 0 1 0 0 8h2.167M12 19v-9m0 0-2 2m2-2 2 2"/>
                                            </svg>
                                            <p className="mb-2 text-sm text-center">
                                                <span className="font-semibold">Click to upload</span> or drag and drop
                                            </p>
                                            <p className="text-xs text-center text-gray-500">SVG, PNG, JPG or GIF</p>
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
                                className="flex justify-center rounded border border-stroke py-2 px-6 font-medium text-black hover:shadow-1"
                            >
                                Cancel
                            </button>

                            <Button
                                variant="primary"
                                className="flex justify-center rounded bg-primary py-2 px-6 font-medium text-gray hover:bg-opacity-90"
                            >
                                {submitting ? "Updating..." : "Update Product"}
                            </Button>
                        </div>

                    </form>
                </div>
            </div>

        </>
    )
}
export default UpdateProduct;