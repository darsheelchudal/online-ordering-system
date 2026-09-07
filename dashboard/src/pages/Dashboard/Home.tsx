import EcommerceMetrics from "../../components/ecommerce/EcommerceMetrics";
import RecentOrders from "../../components/ecommerce/RecentOrders";
import LowStockAlerts from "../../components/ecommerce/LowStockAlerts";
import QuickActions from "../../components/ecommerce/QuickActions";
import PageMeta from "../../components/common/PageMeta";

export default function Home() {
  return (
    <>
      <PageMeta
        title="Admin Control Center | Online Ordering System"
        description="Real-time dashboard for managing products, categories, stock inventory, and customer orders."
      />
      <div className="space-y-6">
        {/* Top Live Statistics Cards */}
        <EcommerceMetrics />

        {/* Quick Action Shortcuts Panel */}
        <QuickActions />

        {/* Grid Layout: Low Stock Alerts & Recent Orders */}
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 xl:col-span-4">
            <LowStockAlerts />
          </div>

          <div className="col-span-12 xl:col-span-8">
            <RecentOrders />
          </div>
        </div>
      </div>
    </>
  );
}
