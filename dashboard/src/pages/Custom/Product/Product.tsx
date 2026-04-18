import {useState, useEffect} from "react";

const Product = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("http://localhost:8000/api/product")
            .then((response) => {

                    return (
                        response.json()
                    )
                }
            )
            .then((data) => {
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
                                    <td className="px-6 py-4">
                                        <form className="max-w-xs mx-auto">
                                            <label htmlFor="counter-input-1" className="sr-only">Choose
                                                quantity:</label>
                                            <div className="relative flex items-center">
                                                <button type="button" id="decrement-button-1"
                                                        data-input-counter-decrement="counter-input-1"
                                                        className="flex items-center justify-center text-body bg-neutral-secondary-medium box-border border border-default-medium hover:bg-neutral-tertiary-medium hover:text-heading focus:ring-4 focus:ring-neutral-tertiary rounded-full text-sm focus:outline-none h-6 w-6">
                                                    <svg className="w-3 h-3 text-heading" aria-hidden="true"
                                                         xmlns="http://www.w3.org/2000/svg" width="24" height="24"
                                                         fill="none"
                                                         viewBox="0 0 24 24">
                                                        <path stroke="currentColor" stroke-linecap="round"
                                                              stroke-linejoin="round"
                                                              stroke-width="2" d="M5 12h14"/>
                                                    </svg>
                                                </button>
                                                <input type="text" id="counter-input-1" data-input-counter
                                                       className="shrink-0 text-heading border-0 bg-transparent text-sm font-normal focus:outline-none focus:ring-0 max-w-[2.5rem] text-center"
                                                       placeholder="" value={product.stockquantity} required/>
                                                <button type="button" id="increment-button-1"
                                                        data-input-counter-increment="counter-input-1"
                                                        className="flex items-center justify-center text-body bg-neutral-secondary-medium box-border border border-default-medium hover:bg-neutral-tertiary-medium hover:text-heading focus:ring-4 focus:ring-neutral-tertiary rounded-full text-sm focus:outline-none h-6 w-6">
                                                    <svg className="w-3 h-3 text-heading" aria-hidden="true"
                                                         xmlns="http://www.w3.org/2000/svg" width="24" height="24"
                                                         fill="none"
                                                         viewBox="0 0 24 24">
                                                        <path stroke="currentColor" stroke-linecap="round"
                                                              stroke-linejoin="round"
                                                              stroke-width="2" d="M5 12h14m-7 7V5"/>
                                                    </svg>
                                                </button>
                                            </div>
                                        </form>
                                    </td>
                                    <td className="px-6 py-4 font-semibold text-heading">
                                        {product.created_at}
                                    </td>
                                    <td className="px-6 py-4">
                                        <a href="#" className="font-medium text-red-800 hover:underline">Remove</a>
                                    </td>
                                    <td className="px-6 py-4">
                                        {product.is_active ? (
                                            <span
                                                className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium">
                                                Active
                                            </span>
                                        ) : (
                                            <span
                                                className="bg-neutral-200 text-neutral-600 px-2 py-1 rounded-full text-xs font-medium">
                                                Inactive
                                            </span>
                                        )}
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