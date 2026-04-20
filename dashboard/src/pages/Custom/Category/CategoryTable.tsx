import {useEffect, useState} from "react";
import {ProductType} from "../../../types/product.ts";
import {FaEdit} from "react-icons/fa";
import {MdCreateNewFolder, MdDelete} from "react-icons/md";
import Button from "../../../components/ui/button/Button.tsx";
import {Link} from "react-router";
import {CategoryType} from "../../../types/category.ts";

const CategoryTable = () => {
    const [categories, setCategories] = useState<CategoryType[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("http://localhost:8000/api/category")
            .then((response) => {

                    return (
                        response.json()
                    )
                }
            )
            .then((data: ProductType[]) => {
                setCategories(data);
                setLoading(false);
            })
            .catch((err) => {
                console.log(err);
                setLoading(false);
            })
    }, []);


    const handleDelete = async (category_id: number) => {
        try {
            const response = await fetch(`http://localhost:8000/api/category/${category_id}`, {
                method: "DELETE"
            });

            if (response.ok) {
                alert("Category Deleted Successful. ");
            } else {
                alert("Category deletion failed. ");
            }
        } catch (err) {
            console.log((err as Error).message);
        }
    }

    if (loading) return <div className="p-10 text-center">Loading products...</div>;


    return (
        <>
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
                            Created At
                        </th>
                        <th scope="col" className="px-6 py-3 font-medium">
                            Action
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
                                        {new Date(category.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 flex gap-2">
                                        <Link to={`/updateCategory/${category.category_id}`}>
                                            <FaEdit size={20} className={`text-blue-500 cursor-pointer`}/>
                                        </Link>
                                        <MdDelete size={20} className={`text-red-600 cursor-pointer`}
                                                  onClick={() => handleDelete(category.category_id)}/>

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


export default CategoryTable;