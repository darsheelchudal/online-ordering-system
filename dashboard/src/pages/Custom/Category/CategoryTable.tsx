import {useEffect, useState} from "react";
import {MdCreateNewFolder, MdDelete} from "react-icons/md";
import Button from "../../../components/ui/button/Button.tsx";
import {Link} from "react-router";
import {toast} from "react-hot-toast";
import {CiWarning} from "react-icons/ci";
import {CategoryType} from "../../../types/category.ts";
import {FaEdit} from "react-icons/fa";
import {getDashboardAssetUrl} from "../../../utils/asset.ts";

const ProductTable = () => {
    const [categories, setCategories] = useState<CategoryType[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<number | null>(null);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);


    useEffect(() => {
        fetch("http://localhost:8000/api/category")
            .then((response) => response.json()
            )
            .then((data: CategoryType[]) => {
                setCategories(data);
                setLoading(false);
            })
            .catch((err) => {
                console.log(err);
                setLoading(false);
            }).finally(() => {
            setLoading(false);
        })
    }, []);


    const handleDelete = async () => {
        console.log("hereeeee", selectedCategoryId);
        if (!selectedCategoryId) return;
        try {
            const response = await fetch(`http://localhost:8000/api/category/${selectedCategoryId}`, {
                method: "DELETE"
            });

            if (response.ok) {
                toast.success("Category Deleted Successful. ");
                setCategories((prevState: CategoryType[]) => {
                    return (
                        prevState.filter((category => category.category_id !== selectedCategoryId))
                    );
                })
            } else {
                toast.error("Category deletion failed. ");
            }
        } catch (err) {
            console.log((err as Error).message);
        } finally {
            setActionLoading(null);
            setDeleteModalOpen(false);
            setSelectedCategoryId(null);
        }
    }

    if (loading) {
        return (
            <div className="p-10 text-center">
                <span
                    className="animate-spin h-6 w-6 border-2 border-gray-400 border-t-transparent rounded-full inline-block"></span>
                <p className="mt-2">Loading categories...</p>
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
                                Are you sure you want to delete this category?
                            </h3>

                            {/* Buttons */}
                            <div className="flex justify-center gap-4">

                                <button
                                    onClick={handleDelete}
                                    className="bg-red-600 text-white px-4 py-2 rounded"
                                    disabled={actionLoading != null}
                                >
                                    {actionLoading === selectedCategoryId ? "Deleting..." : "Yes, delete"}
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
                <Link to={`/createCategory`}>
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
                            Category ID
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Name
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Description
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Image
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Created At
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Status
                        </th>

                    </tr>
                    </thead>
                    <tbody>
                    {
                        categories.map((category: CategoryType) => {
                            return (
                                <tr key={category.category_id}
                                    className="bg-neutral-primary-soft border-b border-default hover:bg-neutral-secondary-medium">

                                    <td className="p-4">
                                        {category.category_id}
                                    </td>
                                    <td className="px-6 py-4 font-semibold text-heading">
                                        {category.name}
                                    </td>
                                    <td className="px-6 py-4 font-semibold text-heading">
                                        {category.description}
                                    </td>
                                    <td className="px-6 py-4 font-semibold text-heading">
                                        {category.image_url ? (
                                            <img
                                                src={getDashboardAssetUrl(category.image_url)}
                                                alt={category.name}
                                                className="h-16 w-16 rounded-lg object-cover border border-gray-200 shadow-xs"
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&auto=format&fit=crop";
                                                }}
                                            />
                                        ) : (
                                            <span className="text-xs text-gray-400 italic">No image</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 font-semibold">
                                        {new Date(category.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className={`flex gap-2`}>
                                            <Link to={`/updateCategory/${category.category_id}`}>
                                                <FaEdit size={20} className={`text-blue-500 cursor-pointer`}/>
                                            </Link>
                                            <MdDelete size={20}
                                                      className={`cursor-pointer text-red-600`}
                                                      onClick={() => {
                                                          setSelectedCategoryId(category.category_id)
                                                          setDeleteModalOpen(true);
                                                      }}
                                            />
                                        </div>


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