import Button from "../../../components/ui/button/Button.tsx";
import {useEffect, useState} from "react";
import {CategoryType} from "../../../types/category.ts";
import {SupplierType} from "../../../types/supplier.ts";


const CreateProductModal = ({onClose}: { onClose: () => void }) => {
    const [categories, setCategories] = useState<CategoryType[]>([]);
    const [suppliers, setSuppliers] = useState<SupplierType[]>([]);

    useEffect(() => {
        fetch("http://localhost:8000/api/category")
            .then((response) => response.json())
            .then((data: CategoryType[]) => setCategories(data))
            .catch((err) => console.log((err as Error).message));

        fetch("http://localhost:8000/api/supplier")
            .then((response) => response.json())
            .then((data: SupplierType[]) => setSuppliers(data))
            .catch((err) => console.log((err as Error).message));
    }, [])

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);

        const data = {
            name: formData.get("name"),
            price: formData.get("price"),
            stockquantity: formData.get("stockquantity"),
            category_id: formData.get("category_id"),
            supplier_id: formData.get("supplier_id"),
            description: formData.get("description")
        };

        try {
            const response = await fetch("http://localhost:8000/api/product", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(data)
            })

            if (response.ok) {
                alert("Product created successfully. ");
            } else {
                alert("Product creation failed. ");
            }
        } catch (err) {
            console.log((err as Error).message);
        }

    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-lg w-full max-w-lg p-5">

                {/* Header */}
                <div className="flex justify-between items-center border-b pb-3">
                    <h3 className="text-lg font-semibold">
                        Create New Product
                    </h3>
                    <button onClick={onClose}>✕</button>
                </div>

                {/* Body */}
                <form className="space-y-4 mt-4" onSubmit={handleSubmit}>

                    {/* Name */}
                    <div>
                        <label className="block text-sm mb-1">Name</label>
                        <input
                            type="text"
                            name="name"
                            className="w-full border px-3 py-2 rounded"
                            placeholder="Product name"
                        />
                    </div>

                    {/* Price + Stock */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-sm mb-1">Price</label>
                            <input
                                type="number"
                                name="price"
                                className="w-full border px-3 py-2 rounded"
                                placeholder="Enter price"
                            />
                        </div>

                        <div>
                            <label className="block text-sm mb-1">
                                Stock Quantity
                            </label>
                            <input
                                type="number"
                                name="stockQuantity"
                                className="w-full border px-3 py-2 rounded"
                                placeholder="Enter stock"
                            />
                        </div>
                    </div>

                    {/* Category + Supplier */}
                    <div className="grid grid-cols-2 gap-3">

                        {/* Category */}
                        <div>
                            <label className="text-sm mb-1">Category</label>
                            <select
                                name="category_id"
                                className="w-full border px-3 py-2 rounded"
                            >
                                <option value="">Select Category</option>
                                {
                                    categories.map((category: CategoryType) => {
                                        return (
                                            <option key={category.category_id}
                                                    value={category.category_id}>
                                                {category.name}
                                            </option>
                                        )
                                    })
                                }

                            </select>
                        </div>

                        {/* Supplier */}
                        <div>
                            <label className="text-sm mb-1">Supplier</label>
                            <select
                                name="supplier_id"
                                className="w-full border px-3 py-2 rounded"
                            >
                                <option value="">Select Supplier</option>
                                {
                                    suppliers.map((supplier: SupplierType) => {
                                        return (
                                            <option key={supplier.supplier_id}
                                                    value={supplier.supplier_id}>{supplier.name}</option>
                                        )
                                    })
                                }

                            </select>
                        </div>

                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm mb-1">
                            Description
                        </label>
                        <textarea
                            name="description"
                            className="w-full border px-3 py-2 rounded"
                            placeholder="Write product description..."
                        />
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-3 pt-3 border-t">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 border rounded"
                        >
                            Cancel
                        </button>

                        <Button
                            variant="primary"
                            className="text-white px-4 py-2 rounded"
                        >
                            Add Product
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateProductModal;