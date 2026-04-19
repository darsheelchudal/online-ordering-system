import Button from "../../../components/ui/button/Button.tsx";

const ProductModal = ({onClose}: { onClose: () => void }) => {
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
                <form className="space-y-4 mt-4">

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
                        <div>
                            <label className="block text-sm mb-1">
                                Category ID
                            </label>
                            <input
                                type="number"
                                name="category_id"
                                className="w-full border px-3 py-2 rounded"
                                placeholder="Category ID"
                            />
                        </div>

                        <div>
                            <label className="block text-sm mb-1">
                                Supplier ID
                            </label>
                            <input
                                type="number"
                                name="supplier_id"
                                className="w-full border px-3 py-2 rounded"
                                placeholder="Supplier ID"
                            />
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

export default ProductModal;