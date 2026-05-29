import type { Category } from "../types/category";

interface CategoryListProps {
    categories: Category[];
    selectedCategoryId: number | "all";
    onSelect: (categoryId: number | "all") => void;
}

function CategoryList({ categories, selectedCategoryId, onSelect }: CategoryListProps) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm backdrop-blur-sm">
            <h2 className="text-lg font-semibold text-slate-900">Shop by category</h2>
            <p className="mt-1 text-sm text-slate-500">Choose a category to filter products.</p>

            <div className="mt-4 flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => onSelect("all")}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                        selectedCategoryId === "all"
                            ? "bg-slate-900 text-white"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                >
                    All
                </button>

                {categories.map((category) => (
                    <button
                        key={category.category_id}
                        type="button"
                        onClick={() => onSelect(category.category_id)}
                        className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                            selectedCategoryId === category.category_id
                                ? "bg-teal-600 text-white"
                                : "bg-teal-50 text-teal-800 hover:bg-teal-100"
                        }`}
                    >
                        {category.name}
                    </button>
                ))}
            </div>
        </section>
    );
}

export default CategoryList;