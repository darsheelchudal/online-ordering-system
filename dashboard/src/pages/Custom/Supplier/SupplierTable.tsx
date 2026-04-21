import {useEffect, useState} from "react";
import {MdCreateNewFolder, MdDelete} from "react-icons/md";
import Button from "../../../components/ui/button/Button.tsx";
import {Link} from "react-router";
import {toast} from "react-hot-toast";
import {CiWarning} from "react-icons/ci";
import {FaEdit} from "react-icons/fa";
import {SupplierType} from "../../../types/supplier.ts";

const SupplierTable = () => {
    const [suppliers, setSuppliers] = useState<SupplierType[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<number | null>(null);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedSupplierId, setSelectedSupplierId] = useState<number | null>(null);

    useEffect(() => {
        fetch("http://localhost:8000/api/supplier")
            .then((response) => response.json()
            )
            .then((data: SupplierType[]) => {
                setSuppliers(data);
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
        if (!selectedSupplierId) return;
        try {
            const response = await fetch(`http://localhost:8000/api/supplier/${selectedSupplierId}`, {
                method: "DELETE"
            });

            if (response.ok) {
                toast.success("Supplier Deleted Successful. ");
                setSuppliers((prevState: SupplierType[]) => {
                    return (
                        prevState.filter((supplier => supplier.supplier_id !== selectedSupplierId))
                    );
                })
            } else {
                toast.error("Supplier deletion failed. ");
            }
        } catch (err) {
            console.log((err as Error).message);
        } finally {
            setActionLoading(null);
            setDeleteModalOpen(false);
            setSelectedSupplierId(null);
        }
    }

    if (loading) {
        return (
            <div className="p-10 text-center">
                <span
                    className="animate-spin h-6 w-6 border-2 border-gray-400 border-t-transparent rounded-full inline-block"></span>
                <p className="mt-2">Loading suppliers...</p>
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
                                Are you sure you want to delete this supplier?
                            </h3>

                            {/* Buttons */}
                            <div className="flex justify-center gap-4">

                                <button
                                    onClick={handleDelete}
                                    className="bg-red-600 text-white px-4 py-2 rounded"
                                    disabled={actionLoading != null}
                                >
                                    {actionLoading === selectedSupplierId ? "Deleting..." : "Yes, delete"}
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
                <Link to={`/createSupplier`}>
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
                            Supplier ID
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Name
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Email
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Phone
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Address
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Status
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Created At
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Action
                        </th>
                    </tr>
                    </thead>
                    <tbody>
                    {
                        suppliers.map((supplier: SupplierType) => {
                            return (
                                <tr key={supplier.supplier_id}
                                    className="bg-neutral-primary-soft border-b border-default hover:bg-neutral-secondary-medium">

                                    <td className="p-4">
                                        {supplier.supplier_id}
                                    </td>
                                    <td className="px-6 py-4 font-semibold text-heading">
                                        {supplier.name}
                                    </td>
                                    <td className="px-6 py-4 font-semibold text-heading">
                                        {supplier.email}
                                    </td>
                                    <td className="px-6 py-4 font-semibold text-heading">
                                        {supplier.phone}
                                    </td>
                                    <td className="px-6 py-4 font-semibold text-heading">
                                        {supplier.address}
                                    </td>
                                    <td className="px-6 py-4 font-semibold text-heading">
                                        {supplier.status}
                                    </td>
                                    <td className="px-6 py-4 font-semibold">
                                        {new Date(supplier.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 flex gap-2">
                                        <Link to={`/updateSupplier/${supplier.supplier_id}`}>
                                            <FaEdit size={20} className={`text-blue-500 cursor-pointer`}/>
                                        </Link>
                                        <MdDelete size={20}
                                                  className={`cursor-pointer text-red-600`}
                                                  onClick={() => {
                                                      setSelectedSupplierId(supplier.supplier_id)
                                                      setDeleteModalOpen(true);
                                                  }}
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


export default SupplierTable;