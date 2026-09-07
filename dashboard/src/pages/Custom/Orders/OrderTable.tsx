import { useState, useEffect } from "react";
import { OrderType, DeliveryPersonType } from "../../../types/orders.ts";
import { toast } from "react-hot-toast";
import { BACKEND_API_URL } from "../../../config/config.ts";
import { getDashboardAssetUrl } from "../../../utils/asset.ts";
import { FaUserShield, FaChevronDown, FaChevronUp } from "react-icons/fa";
import { MdOutlineLocalShipping } from "react-icons/md";

const OrderTable = () => {
    const [orders, setOrders] = useState<OrderType[]>([]);
    const [deliveryPeople, setDeliveryPeople] = useState<DeliveryPersonType[]>([]);
    const [loading, setLoading] = useState(true);
    const [assignModalOpen, setAssignModalOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<OrderType | null>(null);
    const [selectedDeliveryPersonId, setSelectedDeliveryPersonId] = useState<number | "">("");
    const [expandedOrderIds, setExpandedOrderIds] = useState<Set<number>>(new Set());
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("token");
        
        // Fetch orders and delivery persons
        Promise.all([
            fetch(`${BACKEND_API_URL}/api/orders`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }).then(res => {
                if (!res.ok) throw new Error("Failed to fetch orders");
                return res.json();
            }),
            fetch(`${BACKEND_API_URL}/api/deliveryPerson`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }).then(res => {
                if (!res.ok) throw new Error("Failed to fetch delivery personnel");
                return res.json();
            })
        ])
        .then(([ordersData, deliveryPeopleData]) => {
            const parsedOrders = (ordersData as OrderType[]).map(order => ({
                ...order,
                total_amount: Number(order.total_amount) || 0,
                items: (order.items || []).map(item => ({
                    ...item,
                    price: Number(item.price) || 0
                }))
            }));
            setOrders(parsedOrders);
            setDeliveryPeople(deliveryPeopleData);
            setLoading(false);
        })
        .catch(err => {
            console.error(err);
            toast.error(err.message || "An error occurred while loading data");
            setLoading(false);
        });
    }, []);

    const toggleRow = (orderId: number) => {
        setExpandedOrderIds(prev => {
            const next = new Set(prev);
            if (next.has(orderId)) {
                next.delete(orderId);
            } else {
                next.add(orderId);
            }
            return next;
        });
    };

    const handleAssignClick = (order: OrderType) => {
        const dpId = order.deliveryPerson_id ?? (order as any).deliveryperson_id ?? "";
        setSelectedOrder(order);
        setSelectedDeliveryPersonId(dpId);
        setAssignModalOpen(true);
    };

    const handleAssignSubmit = async () => {
        if (!selectedOrder || selectedDeliveryPersonId === "") {
            toast.error("Please select a delivery person");
            return;
        }

        setActionLoading(true);
        const token = localStorage.getItem("token");

        try {
            const response = await fetch(`${BACKEND_API_URL}/api/orders/${selectedOrder.order_id}/assign`, {
                method: "PATCH",
                headers: {
                    "Content-type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    deliveryPerson_id: Number(selectedDeliveryPersonId)
                })
            });

            const result = await response.json();

            if (response.ok) {
                toast.success("Delivery person assigned successfully");
                
                // Find name and phone of selected delivery person
                const selectedDp = deliveryPeople.find(dp => {
                    const id = dp.deliveryperson_id ?? dp.current_lat; // or key name
                    return Number(id) === Number(selectedDeliveryPersonId) || Number((dp as any).deliveryPerson_id) === Number(selectedDeliveryPersonId);
                });

                const dpName = selectedDp ? selectedDp.name : "Assigned";
                const dpPhone = selectedDp ? selectedDp.phone : "";

                setOrders(prev => prev.map(order => 
                    order.order_id === selectedOrder.order_id 
                        ? { 
                            ...order, 
                            deliveryPerson_id: Number(selectedDeliveryPersonId),
                            status: "assigned",
                            delivery_person_name: dpName,
                            delivery_person_phone: dpPhone
                          } 
                        : order
                ));

                setAssignModalOpen(false);
                setSelectedOrder(null);
            } else {
                toast.error(result.message || "Assignment failed");
            }
        } catch (err) {
            console.error(err);
            toast.error("Network error during assignment");
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="p-10 text-center">
                <span className="animate-spin h-6 w-6 border-2 border-gray-400 border-t-transparent rounded-full inline-block"></span>
                <p className="mt-2 text-gray-500">Loading orders...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {assignModalOpen && selectedOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
                    <div className="relative w-full max-w-md p-4">
                        <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 border border-gray-200 dark:border-gray-700">
                            <button
                                onClick={() => setAssignModalOpen(false)}
                                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 font-semibold"
                            >
                                ✕
                            </button>

                            <div className="text-teal-600 dark:text-teal-400 text-4xl mb-4 flex justify-center">
                                <MdOutlineLocalShipping />
                            </div>

                            <h3 className="mb-2 text-lg font-bold text-center text-gray-800 dark:text-white">
                                Assign Delivery Person
                            </h3>
                            <p className="mb-6 text-sm text-center text-gray-500 dark:text-gray-400">
                                Order #{selectedOrder.order_id} - Total Amount: Rs. {selectedOrder.total_amount.toFixed(2)}
                            </p>

                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Select Delivery Personnel
                                </label>
                                <select
                                    value={selectedDeliveryPersonId}
                                    onChange={(e) => setSelectedDeliveryPersonId(e.target.value ? Number(e.target.value) : "")}
                                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-teal-500"
                                >
                                    <option value="">-- Select --</option>
                                    {deliveryPeople.map((dp) => {
                                        const dpId = dp.deliveryperson_id ?? (dp as any).deliveryPerson_id;
                                        return (
                                            <option key={dpId} value={dpId}>
                                                {dp.name} ({dp.phone}) - {dp.status}
                                            </option>
                                        );
                                    })}
                                </select>
                            </div>

                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={() => setAssignModalOpen(false)}
                                    className="bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 px-4 py-2 rounded-lg text-sm font-semibold"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleAssignSubmit}
                                    className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-teal-500 disabled:opacity-50"
                                    disabled={actionLoading || selectedDeliveryPersonId === ""}
                                >
                                    {actionLoading ? "Assigning..." : "Assign"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                    <FaUserShield className="text-teal-600" /> User Orders Management
                </h2>
                <span className="text-sm bg-teal-50 text-teal-700 px-3 py-1 rounded-full font-semibold">
                    {orders.length} Orders Found
                </span>
            </div>

            <div className="relative overflow-x-auto bg-neutral-primary-soft shadow-xs rounded-base border border-default">
                <table className="w-full text-sm text-left text-body">
                    <thead className="text-xs text-body bg-neutral-secondary-medium border-b border-default-medium uppercase tracking-wider">
                        <tr>
                            <th className="px-6 py-4 font-semibold">Order ID</th>
                            <th className="px-6 py-4 font-semibold">Customer</th>
                            <th className="px-6 py-4 font-semibold">Date</th>
                            <th className="px-6 py-4 font-semibold">Total Amount</th>
                            <th className="px-6 py-4 font-semibold">Payment Method</th>
                            <th className="px-6 py-4 font-semibold">Payment Status</th>
                            <th className="px-6 py-4 font-semibold">Order Status</th>
                            <th className="px-6 py-4 font-semibold">Delivery Person</th>
                            <th className="px-6 py-4 font-semibold text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.length === 0 ? (
                            <tr>
                                <td colSpan={9} className="p-8 text-center text-gray-500">
                                    No orders found in the database.
                                </td>
                            </tr>
                        ) : (
                            orders.map((order) => {
                                const isExpanded = expandedOrderIds.has(order.order_id);
                                const hasDp = order.deliveryPerson_id !== null && order.deliveryPerson_id !== undefined;

                                return (
                                    <>
                                        <tr key={order.order_id} className="bg-neutral-primary-soft border-b border-default hover:bg-neutral-secondary-medium/40 transition">
                                            <td className="px-6 py-4 font-medium text-heading">
                                                #{order.order_id}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="font-semibold text-heading">{order.customer_name || `ID: ${order.customer_id}`}</div>
                                                <div className="text-xs text-gray-500">{order.customer_phone}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {order.order_date ? new Date(order.order_date).toLocaleString() : new Date(order.created_at || "").toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 font-bold text-teal-600">
                                                Rs. {order.total_amount.toFixed(2)}
                                            </td>
                                            <td className="px-6 py-4 capitalize">{order.payment_type.replace(/_/g, " ")}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                                    order.payment_status === "paid" 
                                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                                                        : "bg-amber-50 text-amber-700 border border-amber-200"
                                                }`}>
                                                    {order.payment_status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${
                                                    order.status === "assigned"
                                                        ? "bg-blue-50 text-blue-700 border border-blue-200"
                                                        : order.status === "delivered"
                                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                        : "bg-gray-50 text-gray-700 border border-gray-200"
                                                }`}>
                                                    {order.status || "pending"}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {hasDp ? (
                                                    <div>
                                                        <div className="font-semibold text-heading">{order.delivery_person_name}</div>
                                                        <div className="text-xs text-gray-500">{order.delivery_person_phone}</div>
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-400 italic">Unassigned</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-center gap-3">
                                                    <button
                                                        onClick={() => handleAssignClick(order)}
                                                        className="px-3 py-1.5 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-500 rounded-lg shadow-xs transition"
                                                    >
                                                        {hasDp ? "Reassign" : "Assign DP"}
                                                    </button>
                                                    <button
                                                        onClick={() => toggleRow(order.order_id)}
                                                        className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition"
                                                        title="View Items"
                                                    >
                                                        {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                        {isExpanded && (
                                            <tr className="bg-gray-50/50 dark:bg-gray-800/10 border-b border-default">
                                                <td colSpan={9} className="px-8 py-4">
                                                    <div className="space-y-4">
                                                        <div className="flex flex-col md:flex-row md:justify-between gap-4 border-b border-gray-100 pb-3">
                                                            <div>
                                                                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                                                                    Delivery Info
                                                                </h4>
                                                                <p className="text-sm font-semibold text-heading">
                                                                    {order.delivery_address}
                                                                </p>
                                                                {order.customer_email && (
                                                                    <p className="text-xs text-gray-500 mt-1">
                                                                        Customer Email: {order.customer_email}
                                                                    </p>
                                                                )}
                                                            </div>
                                                            {order.delivery_lat !== null && order.delivery_lon !== null && (
                                                                <div>
                                                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                                                                        Coordinates
                                                                    </h4>
                                                                    <p className="text-xs font-mono text-gray-600 bg-gray-100 px-2 py-1 rounded-md">
                                                                        Lat: {order.delivery_lat}, Lon: {order.delivery_lon}
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                                                                Ordered Items ({order.items.length})
                                                            </h4>
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                                {order.items.map((item, index) => (
                                                                    <div key={index} className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 border border-gray-150 rounded-xl">
                                                                        {item.image_url ? (
                                                                            <img 
                                                                                src={getDashboardAssetUrl(item.image_url)} 
                                                                                alt={item.product_name} 
                                                                                className="w-12 h-12 rounded-lg object-cover border border-gray-200" 
                                                                                onError={(e) => {
                                                                                    (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&auto=format&fit=crop";
                                                                                }}
                                                                            />
                                                                        ) : (
                                                                            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 text-xs">
                                                                                No Image
                                                                            </div>
                                                                        )}
                                                                        <div className="flex-1 min-w-0">
                                                                            <p className="text-sm font-bold text-heading truncate">
                                                                                {item.product_name || `Product ID: ${item.product_id}`}
                                                                            </p>
                                                                            <p className="text-xs text-gray-500">
                                                                                Quantity: {item.quantity} × Rs. {item.price.toFixed(2)}
                                                                            </p>
                                                                        </div>
                                                                        <div className="text-sm font-bold text-teal-600 whitespace-nowrap">
                                                                            Rs. {(item.quantity * item.price).toFixed(2)}
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default OrderTable;
