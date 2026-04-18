import {useState, useEffect} from "react";
import {ProductType} from "../../../types/product.ts";
import Switch from "../../../components/form/switch/Switch.tsx";
import {FaEdit} from "react-icons/fa";
import {MdDelete} from "react-icons/md";

const Product = () => {
    const [products, setProducts] = useState<ProductType[]>([]);
    const [loading, setLoading] = useState(true);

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
            })
    }, []);

    console.log(products);

    if (loading) return <div className="p-10 text-center">Loading products...</div>;


    return (
        <>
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
                        products.map((product) => {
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
                                    <td className="px-6 py-4 font-semibold">
                                        {product.stockquantity}
                                    </td>
                                    <td className="px-6 py-4 font-semibold">
                                        {product.category_id}
                                    </td>
                                    <td className="px-6 py-4 font-semibold">
                                        {product.supplier_id}
                                    </td>
                                    <td className="px-6 py-4 font-semibold text-heading">
                                        {new Date(product.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 flex gap-2">
                                        <FaEdit size={20} className={`text-blue-500`}/>
                                        <MdDelete size={20} className={`text-red-600`}/>

                                    </td>
                                    <td className="px-6 py-4">
                                        {
                                            product.is_active ? (
                                                    <Switch
                                                        label="Active"
                                                        defaultChecked={true}
                                                        // onChange={handleSwitchChange}
                                                    />
                                                )
                                                :
                                                (
                                                    <Switch
                                                        label="Inactive"
                                                        defaultChecked={false}
                                                        // onChange={handleSwitchChange}
                                                    />
                                                )
                                        }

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


export default Product;