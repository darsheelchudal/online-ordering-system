import {useState, useEffect} from "react";
import {ProductType} from "../../../types/product.ts";
import Switch from "../../../components/form/switch/Switch.tsx";
import {FaEdit} from "react-icons/fa";
import {MdCreateNewFolder, MdDelete} from "react-icons/md";
import Button from "../../../components/ui/button/Button.tsx";
import {Link} from "react-router";
import {toast} from "react-hot-toast";
import {CiWarning} from "react-icons/ci";
import {getDashboardAssetUrl} from "../../../utils/asset.ts";

const ProductTable = () => {
    const [products, setProducts] = useState<ProductType[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<number | null>(null);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedProductId, setSelectedProductId] = useState<number | null>(null);

    useEffect(() => {
        fetch("http://localhost:8000/api/product")
            .then((response) => {
                    return (
                        response.json()
                    )
                }
            )
            .then((data: ProductType[]) => {
                setProducts(data);
                setLoading(false);
            })
            .catch((err) => {
                console.log(err);
                setLoading(false);
            }).finally(() => {
            setLoading(false);
        })
    }, []);


    const handleStatusToggle = async (product_id: number, currentStatus: boolean) => {
        if (actionLoading === product_id) return;

        const newStatus = !currentStatus;
        setActionLoading(product_id);

        try {
            const response = await fetch(`http://localhost:8000/api/product/${product_id}`, {
                method: "PATCH",
                headers: {'Content-type': 'application/json'},
                body: JSON.stringify({is_active: newStatus})
            })

            if (response.ok) {
                // Update the Local State (UI)
                setProducts((prevState) => {
                    return prevState.map((prev) => {
                        return prev.product_id === product_id ? {...prev, is_active: newStatus} : prev;
                    })
                })
            } else {
                toast.error("Failed to update status on the server.");
            }
        } catch (err) {
            console.log((err as Error).message);
        } finally {
            setActionLoading(null);
        }
    }

    const handleDelete = async () => {
        if (!selectedProductId) return;
        try {
            const response = await fetch(`http://localhost:8000/api/product/${selectedProductId}`, {
                method: "DELETE"
            });

            if (response.ok) {
                toast.success("Product Deleted Successful. ");
                setProducts((prevState: ProductType[]) => {
                    return (
                        prevState.filter((product => product.product_id !== selectedProductId))
                    );
                })
            } else {
                toast.error("Product deletion failed. ");
            }
        } catch (err) {
            console.log((err as Error).message);
        } finally {
            setDeleteModalOpen(false);
            setSelectedProductId(null);
        }
    }

    if (loading) {
        return (
            <div className="p-10 text-center">
                <span
                    className="animate-spin h-6 w-6 border-2 border-gray-400 border-t-transparent rounded-full inline-block"></span>
                <p className="mt-2">Loading products...</p>
            </div>
        );
    }


    return (
        <>
            {deleteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20">

                    <div className="relative w-full max-w-md p-4">

                        <div className="relative bg-white rounded-lg shadow p-6 text-center">

                            {/* Close */}
                            <button
                                onClick={() => setDeleteModalOpen(false)}
                                className="absolute top-3 right-3"
                            >
                                ✕
                            </button>

                            {/* Icon */}
                            <div className="text-red-500 text-5xl mb-4 flex justify-center items-center">
                                <CiWarning/>
                            </div>

                            {/* Text */}
                            <h3 className="mb-6 text-gray-700">
                                Are you sure you want to delete this product?
                            </h3>

                            {/* Buttons */}
                            <div className="flex justify-center gap-4">

                                <button
                                    onClick={handleDelete}
                                    className="bg-red-600 text-white px-4 py-2 rounded"
                                    disabled={actionLoading != null}
                                >
                                    {actionLoading === selectedProductId ? "Deleting..." : "Yes, delete"}
                                </button>

                                <button
                                    onClick={() => setDeleteModalOpen(false)}
                                    className="bg-gray-200 px-4 py-2 rounded"
                                >
                                    Cancel
                                </button>

                            </div>

                        </div>
                    </div>
                </div>
            )}
            <div className="p-2 flex justify-end">
                <Link to={`/createProduct`}>
                    <Button size="sm" variant="primary" className="rounded-3xl">
                        Add <MdCreateNewFolder size={20}/>
                    </Button>
                </Link>
            </div>


            <div
                className="relative overflow-x-auto bg-neutral-primary-soft shadow-xs rounded-base border border-default">

                <table className="w-full text-sm text-left rtl:text-right text-body">
                    <thead className="text-sm text-body bg-neutral-secondary-medium border-b border-default-medium">
                    <tr>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Product ID
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Name
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Price
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Image
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Stock Quantity
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Category
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Supplier
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Created At
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Action
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Status
                        </th>
                    </tr>
                    </thead>
                    <tbody>
                    {
                        products.map((product: ProductType) => {
                            return (
                                <tr key={product.product_id}
                                    className="bg-neutral-primary-soft border-b border-default hover:bg-neutral-secondary-medium">

                                    <td className="p-4">
                                        {product.product_id}
                                    </td>
                                    <td className="px-6 py-4 font-semibold text-heading">
                                        {product.name}
                                    </td>
                                    <td className="px-6 py-4 font-semibold text-heading">
                                        {product.price}
                                    </td>
                                    <td className="px-6 py-4 font-semibold text-heading">
                                        {product.image_url ? (
                                            <img
                                                src={getDashboardAssetUrl(product.image_url)}
                                                alt={product.name}
                                                className="h-16 w-16 rounded-lg object-cover border border-gray-200 shadow-xs"
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&auto=format&fit=crop";
                                                }}
                                            />
                                        ) : (
                                            <span className="text-xs text-gray-400 italic">No image</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 font-semibold">
                                        {product.stockquantity}
                                    </td>
                                    <td className="px-6 py-4 font-semibold">
                                        {product.category_name}
                                    </td>
                                    <td className="px-6 py-4 font-semibold">
                                        {product.supplier_name}
                                    </td>
                                    <td className="px-6 py-4 font-semibold text-heading">
                                        {new Date(product.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className={`flex gap-2`}>
                                            <Link to={`/updateProduct/${product.product_id}`}>
                                                <FaEdit size={20} className={`text-blue-500 cursor-pointer`}/>
                                            </Link>
                                            <MdDelete size={20}
                                                      className={`cursor-pointer text-red-600`}
                                                      onClick={() => {
                                                          setSelectedProductId(product.product_id)
                                                          setDeleteModalOpen(true);
                                                      }}
                                            />
                                        </div>

                                    </td>
                                    <td className="px-6 py-4">

                                        <Switch
                                            label={product.is_active ? "Active" : "Inactive"}
                                            defaultChecked={product.is_active}
                                            onChange={() => handleStatusToggle(product.product_id, product.is_active)}
                                            disabled={actionLoading === product.product_id}
                                        />


                                    </td>
                                </tr>
                            )

                        })
                    }


                    </tbody>
                </table>
            </div>

        </>
    )
}


export default ProductTable;