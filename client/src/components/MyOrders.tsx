import {useEffect, useState} from "react";
import type {CustomerOrder} from "../types/order";

interface MyOrdersProps {
  orders: CustomerOrder[];
  loading: boolean;
  error: string | null;
  onCancelOrder: (orderId: number) => Promise<void>;
}

export default function MyOrders({orders, loading, error, onCancelOrder}: MyOrdersProps) {
  const [selectedOrder, setSelectedOrder] = useState<CustomerOrder | null>(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedOrder) return;
    const refreshedOrder = orders.find((order) => order.order_id === selectedOrder.order_id);
    if (refreshedOrder) setSelectedOrder(refreshedOrder);
  }, [orders, selectedOrder]);

  const canCancel = selectedOrder && ["pending", "confirmed"].includes(selectedOrder.status.toLowerCase());

  const handleCancel = async () => {
    if (!selectedOrder || !canCancel) return;
    if (!window.confirm(`Cancel order #${selectedOrder.order_id}?`)) return;

    setCancelLoading(true);
    setCancelError(null);
    try {
      await onCancelOrder(selectedOrder.order_id);
      setSelectedOrder({...selectedOrder, status: "cancelled"});
    } catch (cancelRequestError) {
      setCancelError((cancelRequestError as Error).message);
    } finally {
      setCancelLoading(false);
    }
  };

  return (
    <>
      <section className="rounded-3xl border border-slate-200 bg-white/80 p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700">Customer account</p>
          <h2 className="mt-1 text-xl font-extrabold text-slate-900">My orders</h2>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">{orders.length} total</span>
      </div>
      {loading && <p className="mt-5 text-sm text-slate-500">Loading your orders...</p>}
      {error && <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-600">{error}</p>}
      {!loading && !error && orders.some((order) => order.status.toLowerCase() === "assigned" && order.delivery_person_name) && (
        <div className="mt-5 rounded-2xl border border-teal-200 bg-teal-50 p-4 text-sm font-semibold text-teal-800">
          {orders.filter((order) => order.status.toLowerCase() === "assigned" && order.delivery_person_name).map((order) => (
            <p key={order.order_id}>{order.delivery_person_name} is assigned to order #{order.order_id}{order.deliveryperson_distance_km != null ? ` and ${Number(order.deliveryperson_distance_km).toFixed(1)} km away` : ""}{order.deliveryperson_eta_minutes != null ? `, approximately ${order.deliveryperson_eta_minutes} minutes in normal traffic` : ""}.</p>
          ))}
        </div>
      )}
      {!loading && !error && orders.length === 0 && (
        <p className="mt-5 text-sm text-slate-500">Your completed orders will appear here.</p>
      )}
        <div className="mt-5 space-y-3">
          {orders.map((order) => (
            <button
              type="button"
              key={order.order_id}
              onClick={() => setSelectedOrder(order)}
              className="block w-full rounded-2xl border border-slate-200 p-4 text-left transition hover:border-teal-300 hover:bg-teal-50/40"
            >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-extrabold text-slate-900">Order #{order.order_id}</p>
                <p className="mt-1 text-xs text-slate-500">{new Date(order.created_at).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-extrabold text-teal-700">Rs. {Number(order.total_amount).toFixed(2)}</p>
                <p className="text-xs font-bold capitalize text-slate-500">{order.status} · {order.payment_status}</p>
              </div>
            </div>
            <p className="mt-3 truncate text-xs text-slate-600">{order.items.map((item) => `${item.product_name} x${item.quantity}`).join(", ")}</p>
            <p className="mt-2 text-xs font-semibold text-teal-700">View order details</p>
            </button>
          ))}
        </div>
      </section>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close order details"
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setSelectedOrder(null)}
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-6 py-4 text-white">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-teal-300">Order details</p>
                <h2 className="mt-1 text-lg font-extrabold">Order #{selectedOrder.order_id}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="max-h-[calc(90vh-76px)] space-y-5 overflow-y-auto px-6 py-5">
              <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Status</p>
                  <p className="mt-1 font-bold capitalize text-slate-900">{selectedOrder.status.replace(/_/g, " ")}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total</p>
                  <p className="mt-1 font-extrabold text-teal-700">Rs. {Number(selectedOrder.total_amount).toFixed(2)}</p>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Items</h3>
                <div className="space-y-2">
                  {selectedOrder.items.map((item) => (
                    <div key={item.order_item_id} className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-3">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{item.product_name}</p>
                        <p className="text-xs text-slate-500">Quantity: {item.quantity}</p>
                      </div>
                      <p className="text-sm font-bold text-slate-900">Rs. {(Number(item.price) * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 rounded-2xl border border-slate-200 p-4 text-sm">
                <p><span className="font-bold text-slate-700">Deliver to:</span> {selectedOrder.delivery_address}</p>
                <p><span className="font-bold text-slate-700">Payment:</span> {selectedOrder.payment_status}</p>
                {selectedOrder.delivery_person_name && <p><span className="font-bold text-slate-700">Delivery person:</span> {selectedOrder.delivery_person_name}{selectedOrder.delivery_person_phone ? ` · ${selectedOrder.delivery_person_phone}` : ""}</p>}
                {selectedOrder.deliveryperson_current_lat != null && selectedOrder.deliveryperson_current_lon != null && <p className="text-xs text-slate-500">Latest delivery location: {selectedOrder.deliveryperson_current_lat}, {selectedOrder.deliveryperson_current_lon}</p>}
                {["assigned", "accepted"].includes(selectedOrder.status.toLowerCase()) && selectedOrder.delivery_person_name && selectedOrder.deliveryperson_distance_km != null && <p className="rounded-xl bg-teal-50 p-3 text-sm font-bold text-teal-800">{selectedOrder.delivery_person_name} is handling your trip and is {Number(selectedOrder.deliveryperson_distance_km).toFixed(1)} km away. Estimated arrival: approximately {selectedOrder.deliveryperson_eta_minutes ?? Math.max(1, Math.ceil(Number(selectedOrder.deliveryperson_distance_km) / 25 * 60))} minutes with no traffic.</p>}
              </div>
              {cancelError && <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-600">{cancelError}</p>}
              {canCancel && (
                <button
                  type="button"
                  onClick={() => void handleCancel()}
                  disabled={cancelLoading}
                  className="w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {cancelLoading ? "Cancelling..." : "Cancel Order"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}