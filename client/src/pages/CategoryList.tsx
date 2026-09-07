import type { Category } from "../types/category";

interface CategoryListProps {
  categories: Category[];
  selectedCategoryId: number | "all";
  onSelect: (categoryId: number | "all") => void;
}

export default function CategoryList({
  categories,
  selectedCategoryId,
  onSelect,
}: CategoryListProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Categories ({categories.length})
        </h2>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          type="button"
          onClick={() => onSelect("all")}
          className={`flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-bold transition-all duration-200 whitespace-nowrap shadow-xs ${
            selectedCategoryId === "all"
              ? "bg-slate-900 text-white shadow-slate-900/20 shadow-md scale-102"
              : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
          }`}
        >
          <span>🛍️</span>
          <span>All Products</span>
        </button>

        {categories.map((category) => {
          const isSelected = selectedCategoryId === category.category_id;
          const icon = category.name.includes("Electr") || category.name.includes("Tech")
            ? "🎧"
            : category.name.includes("Fashion") || category.name.includes("Apparel")
            ? "👕"
            : category.name.includes("Home") || category.name.includes("Living")
            ? "🏠"
            : category.name.includes("Beauty") || category.name.includes("Care")
            ? "💄"
            : category.name.includes("Sport") || category.name.includes("Fitness")
            ? "🏋️"
            : "📦";

          return (
            <button
              key={category.category_id}
              type="button"
              onClick={() => onSelect(category.category_id)}
              className={`flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-bold transition-all duration-200 whitespace-nowrap shadow-xs ${
                isSelected
                  ? "bg-teal-600 text-white shadow-teal-600/20 shadow-md scale-102"
                  : "bg-white text-slate-700 hover:bg-teal-50 hover:text-teal-800 border border-slate-200"
              }`}
            >
              <span>{icon}</span>
              <span>{category.name}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}