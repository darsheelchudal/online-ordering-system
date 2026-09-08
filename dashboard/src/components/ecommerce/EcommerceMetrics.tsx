import { useEffect, useState } from "react";
import {
  ArrowUpIcon,
  BoxIconLine,
  GroupIcon,
} from "../../icons";
import Badge from "../ui/badge/Badge";

interface MetricsData {
  totalCustomers: number;
  totalOrders: number;
  totalProducts: number;
  totalCategories: number;
  moneyToCollect: number;
  lowStockProducts: number;
}

export default function EcommerceMetrics() {
  const [metrics, setMetrics] = useState<MetricsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMetrics = () => fetch("http://localhost:8000/api/admin/metrics")
      .then((res) => res.json())
      .then((data) => setMetrics(data))
      .catch((err) => console.error("Failed to load metrics:", err))
      .finally(() => setLoading(false));
    void loadMetrics();
    const interval = window.setInterval(() => void loadMetrics(), 10000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6">
      {/* Customers Card */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-xl dark:bg-gray-800">
          <GroupIcon className="text-gray-800 size-6 dark:text-white/90" />
        </div>
        <div className="flex items-end justify-between mt-5">
          <div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Total Customers
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              {loading ? "..." : (metrics?.totalCustomers ?? 0).toLocaleString()}
            </h4>
          </div>
          <Badge color="success">
            <ArrowUpIcon />
            Active
          </Badge>
        </div>
      </div>

      {/* Orders Card */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-teal-50 rounded-xl dark:bg-teal-900/30">
          <BoxIconLine className="text-teal-600 size-6 dark:text-teal-400" />
        </div>
        <div className="flex items-end justify-between mt-5">
          <div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Total Orders
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              {loading ? "..." : (metrics?.totalOrders ?? 0).toLocaleString()}
            </h4>
          </div>
          <Badge color="info">
            Live DB
          </Badge>
        </div>
      </div>

      {/* Products Card */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-purple-50 rounded-xl dark:bg-purple-900/30">
          <BoxIconLine className="text-purple-600 size-6 dark:text-purple-400" />
        </div>
        <div className="flex items-end justify-between mt-5">
          <div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Total Products
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              {loading ? "..." : (metrics?.totalProducts ?? 0).toLocaleString()}
            </h4>
          </div>
          <Badge color={metrics && metrics.lowStockProducts > 0 ? "warning" : "success"}>
            {metrics ? `${metrics.lowStockProducts} Low Stock` : "Stock"}
          </Badge>
        </div>
      </div>

      {/* Outstanding collection card */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-emerald-50 rounded-xl dark:bg-emerald-900/30">
          <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">Rs</span>
        </div>
        <div className="flex items-end justify-between mt-5">
          <div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Money to Collect
            </span>
            <h4 className="mt-2 font-bold text-emerald-700 text-title-sm dark:text-emerald-400">
              {loading ? "..." : `Rs. ${(metrics?.moneyToCollect ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            </h4>
          </div>
          <Badge color="success">
            <ArrowUpIcon />
            Unpaid orders
          </Badge>
        </div>
      </div>
    </div>
  );
}
