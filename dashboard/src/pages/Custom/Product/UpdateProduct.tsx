import {useNavigate, useParams} from "react-router";
import Button from "../../../components/ui/button/Button.tsx";
import {useEffect, useState} from "react";
import {ProductType} from "../../../types/product.ts";
import {CategoryType} from "../../../types/category.ts";
import {SupplierType} from "../../../types/supplier.ts";
import {toast} from "react-hot-toast";

const UpdateProduct = () => {
    const params = useParams();
    const product_id: number = Number(params.id);

    const navigate = useNavigate();

    const [product, setProduct] = useState<ProductType>();
    const [categories, setCategories] = useState<CategoryType[]>([]);
    const [suppliers, setSuppliers] = useState<SupplierType[]>([]);
    const [submitting, setSubmitting] = useState(false);


    useEffect(() => {
        fetch(`http://localhost:8000/api/product/${product_id}`)
            .then((response) => response.json())
            .then((data) => setProduct(data))
            .catch((err) => console.log((err as Error).message));

        fetch("http://localhost:8000/api/category")
            .then((response) => response.json())
            .then((data) => setCategories(data))
            .catch((err) => console.log((err as Error).message));

        fetch("http://localhost:8000/api/supplier")
            .then((response) => response.json())
            .then((data) => setSuppliers(data))
            .catch((err) => console.log((err as Error).message));
    }, []);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const {name, value} = e.target;


        setProduct((prevState) => {
            if (!prevState) {
                return prevState;
            }

            return {...prevState, [name]: value};
        })
    }


    console.log(product);
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSubmitting(true);

        if (!product) {
            return;
        }


        const {created_at, updated_at, ...productData} = product;


        try {
            const response = await fetch(`http://localhost:8000/api/product/${product_id}`, {
                method: "PATCH",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    ...productData,
                    price: Number(product?.price),
                    stockquantity: Number(product?.price)
                })
            })

            if (response.ok) {
                toast.success("Product Updated Successfully");
                navigate("/product");
            } else {
                toast.error("Product update failed. ");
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
                        Update Product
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
                            Product Information
                        </h3>
                    </div>

                    <form className="p-6.5" onSubmit={handleSubmit}>

                        {/* Name + Price + Stock */}
                        <div className="mb-4.5 flex flex-col gap-6 xl:flex-row">

                            <div className="w-full xl:w-1/2">
                                <label className="mb-2.5 block text-black dark:text-white">
                                    Product Name
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none focus:border-primary"
                                    value={product?.name}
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
                                    value={product?.price}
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
                                    value={product?.stockquantity}
                                    onChange={handleChange}
                                />
                            </div>

                        </div>

                        {/* Category + Supplier */}
                        <div className="mb-4.5 flex flex-col gap-6 xl:flex-row">

                            <div className="w-full xl:w-1/2">
                                <label className="mb-2.5 block text-black dark:text-white">
                                    Category
                                </label>
                                <select
                                    name="category_id"
                                    className="w-full rounded border border-stroke bg-transparent py-3 px-5 outline-none focus:border-primary"
                                    onChange={handleChange}
                                >
                                    <option>{product?.category_id}</option>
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
                                >
                                    <option value="">{product?.supplier_id}</option>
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

                        {/* Description */}
                        <div className="mb-6">
                            <label className="mb-2.5 block text-black dark:text-white">
                                Description
                            </label>
                            <textarea
                                rows={6}
                                name="description"
                                className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none focus:border-primary"
                                value={product?.description}
                                onChange={handleChange}
                            ></textarea>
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
                                {submitting ? "Updating..." : "Update Product"}
                            </Button>
                        </div>

                    </form>
                </div>
            </div>

        </>
    )
}
export default UpdateProduct
