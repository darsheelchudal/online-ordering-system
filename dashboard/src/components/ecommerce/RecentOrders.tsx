import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import Badge from "../ui/badge/Badge";
import { Link } from "react-router";
import { BACKEND_API_URL } from "../../config/config";

interface OrderItem {
  order_item_id?: number;
  product_name?: string;
  image_url?: string;
  quantity: number;
  price: number;
}

interface OrderData {
  order_id: number;
  customer_name?: string;
  customer_email?: string;
  total_amount: number | string;
  status: string;
  payment_type: string;
  payment_status: string;
  created_at: string;
  delivery_person_name?: string | null;
  delivery_person_phone?: string | null;
  items?: OrderItem[];
}

export default function RecentOrders() {
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const response = await fetch(`${BACKEND_API_URL}/api/orders`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        if (!response.ok) throw new Error("Failed to load recent orders");
        const data = await response.json();
        setOrders(Array.isArray(data) ? data.slice(0, 6) : []);
      } catch (err) {
        console.error("Failed to load recent orders:", err);
      } finally {
        setLoading(false);
      }
    };
    void loadOrders();
    const interval = window.setInterval(() => void loadOrders(), 10000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pb-3 pt-4 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6">
      <div className="flex flex-col gap-2 mb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Recent Customer Orders
          </h3>
          <p className="text-xs text-gray-500">Live order activity from client store</p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/orders"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-theme-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
          >
            View All Orders &rarr;
          </Link>
        </div>
      </div>

      <div className="max-w-full overflow-x-auto">
        <Table>
          <TableHeader className="border-gray-100 dark:border-gray-800 border-y">
            <TableRow>
              <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                Order ID & Customer
              </TableCell>
              <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                Total Amount
              </TableCell>
              <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                Payment Method
              </TableCell>
              <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                Status
              </TableCell>
              <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                Delivery Person
              </TableCell>
            </TableRow>
          </TableHeader>

          <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
            {loading ? (
              <TableRow>
                <td colSpan={5} className="py-4 text-center text-sm text-gray-500">
                  Loading orders...
                </td>
              </TableRow>
            ) : orders.length === 0 ? (
              <TableRow>
                <td colSpan={5} className="py-4 text-center text-sm text-gray-500">
                  No orders recorded yet.
                </td>
              </TableRow>
            ) : (
              orders.map((order) => {
                const amount = Number(order.total_amount).toFixed(2);
                const statusLower = (order.status || "pending").toLowerCase();
                const badgeColor =
                  statusLower === "delivered"
                    ? "success"
                    : statusLower === "assigned" || statusLower === "preparing"
                    ? "info"
                    : statusLower === "cancelled"
                    ? "error"
                    : "warning";

                return (
                  <TableRow key={order.order_id}>
                    <TableCell className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-100 font-bold text-teal-800 dark:bg-teal-900/40 dark:text-teal-300">
                          #{order.order_id}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800 text-theme-sm dark:text-white/90">
                            {order.customer_name || "Guest Customer"}
                          </p>
                          <span className="text-gray-500 text-theme-xs dark:text-gray-400">
                            {order.customer_email || "No email"}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3 font-semibold text-gray-800 text-theme-sm dark:text-white/90">
                      Rs. {amount}
                    </TableCell>
                    <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400 capitalize">
                      {order.payment_type?.replace(/_/g, " ")} ({order.payment_status})
                    </TableCell>
                    <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                      <Badge size="sm" color={badgeColor}>
                        {order.status || "Pending"}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                      {order.delivery_person_name ? <><span className="font-medium text-gray-800 dark:text-white/90">{order.delivery_person_name}</span><span className="block text-xs">{order.delivery_person_phone || "No phone"}</span></> : "Unassigned"}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
