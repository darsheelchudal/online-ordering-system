import type {CustomerOrder} from "../types/order";

interface MyOrdersProps {
  orders: CustomerOrder[];
  loading: boolean;
  error: string | null;
}

export default function MyOrders({orders, loading, error}: MyOrdersProps) {
  return (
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
      {!loading && !error && orders.length === 0 && (
        <p className="mt-5 text-sm text-slate-500">Your completed orders will appear here.</p>
      )}
      <div className="mt-5 space-y-3">
        {orders.map((order) => (
          <article key={order.order_id} className="rounded-2xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-extrabold text-slate-900">Order #{order.order_id}</p>
                <p className="mt-1 text-xs text-slate-500">{new Date(order.created_at).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-extrabold text-teal-700">${Number(order.total_amount).toFixed(2)}</p>
                <p className="text-xs font-bold capitalize text-slate-500">{order.status} · {order.payment_status}</p>
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-600">Deliver to: {order.delivery_address}</p>
            <p className="mt-2 text-xs text-slate-500">{order.items.map((item) => `${item.product_name} x${item.quantity}`).join(", ")}</p>
          </article>
        ))}
      </div>
    </section>
  );
}