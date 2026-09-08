import type { Product } from "../types/product";
import LocationPicker from "./LocationPicker";
import { getProductImage, getProductStock } from "../utils/product";
import { formatCoordinatesLabel } from "../utils/location";

interface DeliveryFormState {
  delivery_address: string;
  delivery_lat: number | null;
  delivery_lon: number | null;
  payment_type: string;
  payment_status: string;
}

interface CartItem {
  product: Product;
  quantity: number;
  lineTotal: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  cartTotal: number;
  onIncrease: (product: Product) => void;
  onDecrease: (productId: number) => void;
  onQuantityChange: (productId: number, quantity: number) => void;
  onRemove: (productId: number) => void;
  onClearCart: () => void;
  deliveryForm: DeliveryFormState;
  onDeliveryFormChange: (updated: DeliveryFormState) => void;
  onPlaceOrder: () => void;
  orderLoading: boolean;
  orderError: string | null;
  orderSuccess: string | null;
  authToken: string;
  onOpenAuth: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  cartTotal,
  onIncrease,
  onDecrease,
  onQuantityChange,
  onRemove,
  onClearCart,
  deliveryForm,
  onDeliveryFormChange,
  onPlaceOrder,
  orderLoading,
  orderError,
  orderSuccess,
  authToken,
  onOpenAuth,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const totalItemsCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const deliveryFee = cartItems.length > 0 ? 50 : 0;
  const grandTotal = cartTotal + deliveryFee;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 bg-slate-900 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/20 text-teal-400 font-bold text-lg">
                🛍️
              </div>
              <div>
                <h2 className="text-lg font-bold">Your Shopping Cart</h2>
                <p className="text-xs text-slate-300">
                  {totalItemsCount} {totalItemsCount === 1 ? "item" : "items"} selected
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Cart Content / Scroll Area */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
            {/* Items List */}
            {cartItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center text-3xl mb-4 text-slate-400">
                  🛒
                </div>
                <h3 className="text-base font-bold text-slate-800">Your cart is empty</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-xs">
                  Browse our delicious menu and add your favorite items to your order.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-teal-500 transition"
                >
                  Explore Menu
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Items ({cartItems.length})
                  </span>
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="text-xs font-semibold text-red-500 hover:text-red-700"
                  >
                    Clear All
                  </button>
                </div>

                <div className="space-y-3">
                  {cartItems.map(({ product, quantity, lineTotal }) => {
                    const stock = getProductStock(product);
                    const isAtMaxStock = quantity >= stock;
                    const imageUrl = getProductImage(product);

                    return (
                      <div
                        key={product.product_id}
                        className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/50 p-3 transition hover:border-slate-200"
                      >
                        <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl bg-slate-200">
                          {imageUrl ? (
                            <img src={imageUrl} alt={product.name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-xs text-slate-400">
                              No image
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-bold text-slate-900 truncate">{product.name}</h4>
                          <p className="text-xs font-semibold text-teal-700 mt-0.5">
                            Rs. {Number(product.price).toFixed(2)}
                          </p>
                          {isAtMaxStock && (
                            <span className="text-[10px] font-semibold text-amber-600 block mt-0.5">
                              Max stock reached ({stock})
                            </span>
                          )}
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          <div className="flex items-center rounded-xl border border-slate-200 bg-white">
                            <button
                              type="button"
                              onClick={() => onDecrease(product.product_id)}
                              className="px-2.5 py-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-l-xl transition font-bold"
                            >
                              -
                            </button>
                            <input
                              type="number"
                              min={1}
                              max={stock}
                              value={quantity}
                              onChange={(event) => {
                                const nextQuantity = Number(event.target.value);
                                if (Number.isInteger(nextQuantity) && nextQuantity >= 1 && nextQuantity <= stock) {
                                  onQuantityChange(product.product_id, nextQuantity);
                                }
                              }}
                              className="w-10 border-0 bg-transparent px-1 text-center text-xs font-bold text-slate-900 outline-none"
                              aria-label={`Quantity for ${product.name}`}
                            />
                            <button
                              type="button"
                              onClick={() => onIncrease(product)}
                              disabled={isAtMaxStock}
                              className="px-2.5 py-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-r-xl transition font-bold disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                              +
                            </button>
                          </div>
                          <span className="text-xs font-bold text-slate-900">
                            Rs. {Number(lineTotal).toFixed(2)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemove(product.product_id)}
                            className="text-[11px] font-semibold text-red-500 hover:text-red-700"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Delivery & Payment Form */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Delivery Address & Map Location
                  </h3>

                  <input
                    value={deliveryForm.delivery_address}
                    onChange={(e) =>
                      onDeliveryFormChange({ ...deliveryForm, delivery_address: e.target.value })
                    }
                    placeholder="Enter full delivery street address"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                  />

                  <LocationPicker
                    selectedPosition={
                      deliveryForm.delivery_lat !== null && deliveryForm.delivery_lon !== null
                        ? { lat: deliveryForm.delivery_lat, lng: deliveryForm.delivery_lon }
                        : null
                    }
                    onLocationChange={(pos) =>
                      onDeliveryFormChange({
                        ...deliveryForm,
                        delivery_lat: Number(pos.lat.toFixed(6)),
                        delivery_lon: Number(pos.lng.toFixed(6)),
                      })
                    }
                    onCurrentLocationChange={(pos) =>
                      onDeliveryFormChange({
                        ...deliveryForm,
                        delivery_address: formatCoordinatesLabel(pos),
                        delivery_lat: Number(pos.lat.toFixed(6)),
                        delivery_lon: Number(pos.lng.toFixed(6)),
                      })
                    }
                  />

                  <div className="rounded-lg bg-slate-200/60 px-3 py-1.5 text-[11px] font-medium text-slate-600">
                    {deliveryForm.delivery_lat !== null && deliveryForm.delivery_lon !== null
                      ? `📍 Location Set: ${deliveryForm.delivery_lat}, ${deliveryForm.delivery_lon}`
                      : "⚠️ Click map or button to set GPS coordinates"}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold uppercase text-slate-500">Payment Option</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onDeliveryFormChange({ ...deliveryForm, payment_type: "cash_on_delivery" })}
                        className={`rounded-xl border p-2 text-xs font-semibold text-center transition ${
                          deliveryForm.payment_type === "cash_on_delivery"
                            ? "border-teal-600 bg-teal-50 text-teal-800"
                            : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        💵 Cash on Delivery
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeliveryFormChange({ ...deliveryForm, payment_type: "online" })}
                        className={`rounded-xl border p-2 text-xs font-semibold text-center transition ${
                          deliveryForm.payment_type === "online"
                            ? "border-teal-600 bg-teal-50 text-teal-800"
                            : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        💳 Online Payment
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Footer Checkout Summary */}
          {cartItems.length > 0 && (
            <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 space-y-3">
              <div className="space-y-1 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-800">Rs. {Number(cartTotal).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Standard Delivery Fee</span>
                  <span className="font-semibold text-slate-800">Rs. {Number(deliveryFee).toFixed(2)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-extrabold text-slate-900">
                  <span>Total Payable</span>
                  <span className="text-teal-700">Rs. {Number(grandTotal).toFixed(2)}</span>
                </div>
              </div>

              {!authToken ? (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-center space-y-2">
                  <p className="text-xs text-amber-800 font-medium">
                    You need to be logged in to complete your order.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAuth();
                    }}
                    className="w-full rounded-xl bg-slate-900 py-2 text-xs font-bold text-white hover:bg-slate-800 transition"
                  >
                    Login / Register to Order
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onPlaceOrder}
                  disabled={orderLoading}
                  className="w-full rounded-xl bg-teal-600 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-teal-500 disabled:opacity-50"
                >
                  {orderLoading ? "Processing Order..." : `Confirm & Place Order (Rs. ${Number(grandTotal).toFixed(2)})`}
                </button>
              )}

              {orderError && (
                <div className="rounded-lg bg-red-50 p-2.5 text-xs text-red-600 font-medium">
                  {orderError}
                </div>
              )}

              {orderSuccess && (
                <div className="rounded-lg bg-emerald-50 p-2.5 text-xs text-emerald-700 font-bold">
                  {orderSuccess}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
