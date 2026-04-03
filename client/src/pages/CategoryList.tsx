import {useEffect, useState} from "react";

interface Category {
    category_id: number;
    name: string;
    description: string;
}

function CategoryList() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [error, setError] = useState<string | null>(null);

    // fetch from the response when the page loads
    useEffect(() => {
        const getCategories = async () => {
            try {
                // Send the request
                const response = await fetch("http://localhost:8000/api/category");

                if (!response.ok) {
                    throw new Error(`Server responded with statusCode ${response.status}`);
                }

                //Parse the Readable Stream into a JSON Object
                const data = await response.json();

                setCategories(data);
            } catch (err) {
                // Handle network error or manual throws
                setError((err as Error).message);
            }
        }

        getCategories();
    }, []); // Empty array means runs on page load
    return (
        <div className={`p-6`}>
            <h1 className={`text-lg font-semibold`}>Database categories</h1>

            {error && <div className={`text-red-500 mb-4`}>Error: {error}</div>}

            <ul>
                {
                    categories.map((category: Category) => {
                        return (
                            <li key={category.category_id} className="p-3 border rounded shadow-sm">
                                <span className="font-bold text-indigo-600">{category.name}</span>
                                <p className="text-sm text-gray-500">{category.description}</p>
                            </li>
                        )
                    })
                }
            </ul>
        </div>
    )
}

export default CategoryList;