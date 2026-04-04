import {useEffect, useState} from 'react';

export default function ProductList() {
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);


    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setIsLoading(true);
                const response = await fetch('http://localhost:8000/api/product');

                if (!response.ok) {
                    throw new Error('Failed to fetch products from server');
                }

                const data = await response.json();

                setProducts(data);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchProducts();
    }, []);


    console.log(products);

    if (isLoading) return <div className="p-10 text-center">Loading Inventory...</div>;
    if (error) return <div className="p-10 text-red-500">Error: {error}</div>;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-800">Product Management</h2>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                    + Add Product
                </button>
            </div>

            <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-semibold">
                <tr>
                    <th className="px-6 py-4">Product Name</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Stock</th>
                    <th className="px-6 py-4">Actions</th>
                </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                {products.map((product) => (
                    <tr key={product.product_id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4 font-medium text-gray-900">{product.name}</td>
                        <td className="px-6 py-4 text-gray-600">
                <span className="bg-gray-100 px-2 py-1 rounded text-xs">
                  {product.category_id}
                </span>
                        </td>
                        <td className="px-6 py-4 text-gray-900">Rs. {product.price}</td>
                        <td className="px-6 py-4">
                <span className={`font-bold ${product.stockquantity < 10 ? 'text-red-500' : 'text-green-600'}`}>
                  {product.stockquantity}
                </span>
                        </td>
                        <td className="px-6 py-4">
                            <button className="text-blue-600 hover:underline mr-4">Edit</button>
                            <button className="text-red-500 hover:underline">Delete</button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}