import { useState } from "react";
import { Link } from "react-router";
import { toast } from "react-hot-toast";

export default function QuickActions() {
  const [seeding, setSeeding] = useState(false);

  const handleSeedDatabase = async () => {
    if (seeding) return;
    setSeeding(true);
    try {
      const res = await fetch("http://localhost:8000/api/admin/seed", {
        method: "POST",
      });
      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || "Database seeded with sample product data!");
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        toast.error(data.message || "Seeding failed.");
      }
    } catch (err) {
      toast.error("Network error during database seed.");
    } finally {
      setSeeding(false);
    }
  };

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

        <button
          type="button"
          onClick={handleSeedDatabase}
          disabled={seeding}
          className="flex flex-col items-center justify-center rounded-xl border border-teal-200 bg-teal-50 p-4 text-center hover:bg-teal-100 transition group disabled:opacity-50"
        >
          <span className="text-2xl mb-1 group-hover:scale-110 transition">🌱</span>
          <span className="text-xs font-bold text-teal-800">
            {seeding ? "Seeding..." : "Seed Product Data"}
          </span>
        </button>
      </div>
    </div>
  );
}
