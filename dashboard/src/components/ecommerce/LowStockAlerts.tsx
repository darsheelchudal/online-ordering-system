import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ProductType } from "../../types/product";
import { getDashboardAssetUrl } from "../../utils/asset";
import Badge from "../ui/badge/Badge";

export default function LowStockAlerts() {
  const [lowStockItems, setLowStockItems] = useState<ProductType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLowStock = () => fetch("http://localhost:8000/api/product")
      .then((res) => res.json())
      .then((data: ProductType[]) => {
        const filtered = data.filter(
          (p) => Number(p.stockquantity ?? 0) <= 5
        );
        setLowStockItems(filtered);
      })
      .catch((err) => console.error("Failed to load low stock items:", err))
      .finally(() => setLoading(false));
    void loadLowStock();
    const interval = window.setInterval(() => void loadLowStock(), 15000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            ⚠️ Low Stock Warnings
          </h3>
          <p className="text-xs text-gray-500">Products with 5 or fewer items remaining</p>
        </div>
        <Link
          to="/product"
          className="text-xs font-medium text-teal-600 hover:underline"
        >
          Manage Inventory &rarr;
        </Link>
      </div>

      {loading ? (
        <div className="py-6 text-center text-xs text-gray-400">Loading inventory status...</div>
      ) : lowStockItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-200 p-6 text-center text-xs text-emerald-600 font-semibold bg-emerald-50/50">
          ✅ All product stock levels are healthy!
        </div>
      ) : (
        <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
          {lowStockItems.map((product) => {
            const stock = Number(product.stockquantity ?? 0);
            return (
              <div
                key={product.product_id}
                className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-gray-50/50 p-3 dark:border-gray-800 dark:bg-gray-800/40"
              >
                <div className="flex items-center gap-3">
                  {product.image_url ? (
                    <img
                      src={getDashboardAssetUrl(product.image_url)}
                      alt={product.name}
                      className="h-10 w-10 rounded-lg object-cover border border-gray-200"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                      📦
                    </div>
                  )}
                  <div>
                    <h4 className="text-xs font-bold text-gray-800 dark:text-white">
                      {product.name}
                    </h4>
                    <span className="text-[11px] text-gray-500">
                      Rs. {Number(product.price).toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge color={stock === 0 ? "error" : "warning"}>
                    {stock === 0 ? "OUT OF STOCK" : `${stock} Left`}
                  </Badge>
                  <Link
                    to={`/updateProduct/${product.product_id}`}
                    className="rounded-lg bg-gray-200 dark:bg-gray-700 px-2 py-1 text-[11px] font-semibold text-gray-700 dark:text-gray-200 hover:bg-teal-600 hover:text-white transition"
                  >
                    Restock
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
