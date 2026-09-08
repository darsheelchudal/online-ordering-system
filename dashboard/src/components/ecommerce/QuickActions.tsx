import { Link } from "react-router";

export default function QuickActions() {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          ⚡ Quick Management Panel
        </h3>
        <p className="text-xs text-gray-500">Shortcuts to manage inventory and system data</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Link
          to="/createProduct"
          className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-gray-50 p-4 text-center hover:bg-teal-50 hover:border-teal-300 transition group"
        >
          <span className="text-2xl mb-1 group-hover:scale-110 transition">📦</span>
          <span className="text-xs font-bold text-gray-800 dark:text-white group-hover:text-teal-700">
            Add Product
          </span>
        </Link>

        <Link
          to="/createCategory"
          className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-gray-50 p-4 text-center hover:bg-teal-50 hover:border-teal-300 transition group"
        >
          <span className="text-2xl mb-1 group-hover:scale-110 transition">🏷️</span>
          <span className="text-xs font-bold text-gray-800 dark:text-white group-hover:text-teal-700">
            Add Category
          </span>
        </Link>

        <Link
          to="/orders"
          className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-gray-50 p-4 text-center hover:bg-teal-50 hover:border-teal-300 transition group"
        >
          <span className="text-2xl mb-1 group-hover:scale-110 transition">🚚</span>
          <span className="text-xs font-bold text-gray-800 dark:text-white group-hover:text-teal-700">
            View Orders
          </span>
        </Link>

      </div>
    </div>
  );
}
