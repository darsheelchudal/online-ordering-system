import { useEffect, useMemo, useState, type FormEvent } from "react";
import "./App.css";
import CategoryList from "./pages/CategoryList";
import ProductList from "./pages/ProductList";
import LocationPicker from "./components/LocationPicker";
import { getCategories } from "./services/categoryService";
import { createOrder } from "./services/orderService";
import { getProducts } from "./services/productService";
import { useCart } from "./context/CartContext";
import { useCustomerSession } from "./hooks/useCustomerSession";
import type { CustomerAuthFormValues } from "./types/auth";
import type { Category } from "./types/category";
import type { Product } from "./types/product";
import { formatCoordinatesLabel } from "./utils/location";
import { getProductStock } from "./utils/product";

interface DeliveryFormState {
    delivery_address: string;
    delivery_lat: number | null;
    delivery_lon: number | null;
    payment_type: string;
    payment_status: string;
}

const initialAuthForm: CustomerAuthFormValues = {
    name: "",
    email: "",
    password: "",
    address: "",
    phone: "",
};

const initialDeliveryForm: DeliveryFormState = {
    delivery_address: "",
    delivery_lat: null,
    delivery_lon: null,
    payment_type: "cash_on_delivery",
    payment_status: "pending",
};

function App() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [selectedCategoryId, setSelectedCategoryId] = useState<number | "all">("all");
    const { cart, setItemQuantity, clearCart } = useCart();

    const [loadingCatalog, setLoadingCatalog] = useState(true);
    const [catalogError, setCatalogError] = useState<string | null>(null);

    const [isRegisterMode, setIsRegisterMode] = useState(false);
    const [authForm, setAuthForm] = useState<CustomerAuthFormValues>(initialAuthForm);
    const { authToken, authCustomer, authError, authLoading, submitAuth, logout } = useCustomerSession();

    const [deliveryForm, setDeliveryForm] = useState<DeliveryFormState>(initialDeliveryForm);
    const [orderLoading, setOrderLoading] = useState(false);
    const [orderError, setOrderError] = useState<string | null>(null);
    const [orderSuccess, setOrderSuccess] = useState<string | null>(null);

    useEffect(() => {
        const loadCatalog = async () => {
            try {
                setLoadingCatalog(true);
                setCatalogError(null);
                const [categoryData, productData] = await Promise.all([getCategories(), getProducts()]);
                setCategories(categoryData);
                setProducts(productData);
            } catch (error) {
                setCatalogError((error as Error).message);
            } finally {
                setLoadingCatalog(false);
            }
        };

        loadCatalog();
    }, []);

    const categoryNameById = useMemo(() => {
        return categories.reduce<Record<number, string>>((accumulator, category) => {
            accumulator[category.category_id] = category.name;
            return accumulator;
        }, {});
    }, [categories]);

    const filteredProducts = useMemo(() => {
        if (selectedCategoryId === "all") {
            return products;
        }
        return products.filter((product) => product.category_id === selectedCategoryId);
    }, [products, selectedCategoryId]);

    const cartItems = useMemo(() => {
        return products
            .filter((product) => (cart[product.product_id] ?? 0) > 0)
            .map((product) => {
                const quantity = cart[product.product_id] ?? 0;
                return {
                    product,
                    quantity,
                    lineTotal: product.price * quantity,
                };
            });
    }, [products, cart]);

    const cartTotal = useMemo(() => {
        return cartItems.reduce((total, item) => total + item.lineTotal, 0);
    }, [cartItems]);

    const cartItemCount = useMemo(() => {
        return cartItems.reduce((count, item) => count + item.quantity, 0);
    }, [cartItems]);

    const updateCartQuantity = (productId: number, nextQuantity: number) => {
        setItemQuantity(productId, nextQuantity);
    };

    const increaseItem = (product: Product) => {
        const currentQuantity = cart[product.product_id] ?? 0;
        const stock = getProductStock(product);
        if (currentQuantity >= stock) {
            return;
        }
        updateCartQuantity(product.product_id, currentQuantity + 1);
    };

    const decreaseItem = (productId: number) => {
        const currentQuantity = cart[productId] ?? 0;
        updateCartQuantity(productId, currentQuantity - 1);
    };

    const handleAuthSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        setOrderSuccess(null);

        try {
            await submitAuth(authForm, isRegisterMode);
            setAuthForm((currentForm) => ({
                ...currentForm,
                password: "",
            }));
        } catch {
            // Error state is handled inside the session hook.
        }
    };

    const handleLogout = () => {
        logout();
    };

    const handlePlaceOrder = async () => {
        setOrderError(null);
        setOrderSuccess(null);

        if (!authToken) {
            setOrderError("Please login as customer before placing an order.");
            return;
        }

        if (cartItems.length === 0) {
            setOrderError("Your cart is empty. Add at least one item.");
            return;
        }

        if (!deliveryForm.delivery_address.trim()) {
            setOrderError("Please enter delivery address.");
            return;
        }

        if (deliveryForm.delivery_lat === null || deliveryForm.delivery_lon === null) {
            setOrderError("Please select your home location on the map.");
            return;
        }

        setOrderLoading(true);

        try {
            const response = await createOrder(
                {
                    items: cartItems.map((item) => ({
                        product_id: item.product.product_id,
                        quantity: item.quantity,
                    })),
                    payment_type: deliveryForm.payment_type,
                    payment_status: deliveryForm.payment_status,
                    delivery_address: deliveryForm.delivery_address,
                    delivery_lat: deliveryForm.delivery_lat,
                    delivery_lon: deliveryForm.delivery_lon,
                },
                authToken,
            );

            setOrderSuccess(`${response.message} Order ID: ${response.data.order_id}`);
            clearCart();
        } catch (error) {
            setOrderError((error as Error).message);
        } finally {
            setOrderLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-[radial-gradient(circle_at_top_right,#ccfbf1,transparent_36%),radial-gradient(circle_at_bottom_left,#fde68a,transparent_28%),#f8fafc] px-4 py-8 text-slate-900 md:px-8">
            <div className="mx-auto max-w-7xl">
                <header className="mb-6 rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm backdrop-blur-sm">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-teal-700">Online ordering client</p>
                    <h1 className="mt-2 text-3xl font-black leading-tight text-slate-900">Browse products and place orders instantly</h1>
                    <p className="mt-2 max-w-2xl text-sm text-slate-600">
                        Connected to your backend APIs for categories, products, customer auth, and order creation.
                    </p>
                    <p className="mt-1 text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
                        Browse freely. Login is only required when placing an order.
                    </p>
                </header>

                {loadingCatalog ? <div className="text-center text-slate-600">Loading products and categories...</div> : null}
                {catalogError ? <div className="rounded-xl bg-red-50 p-4 text-red-600">{catalogError}</div> : null}

                {!loadingCatalog && !catalogError ? (
                    <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
                        <section className="space-y-5">
                            <CategoryList
                                categories={categories}
                                selectedCategoryId={selectedCategoryId}
                                onSelect={setSelectedCategoryId}
                            />
                            <ProductList
                                products={filteredProducts}
                                cart={cart}
                                categoryNameById={categoryNameById}
                                onIncrease={increaseItem}
                                onDecrease={decreaseItem}
                            />
                        </section>

                        <aside className="space-y-5">
                            <section className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm backdrop-blur-sm">
                                <div className="mb-4 flex items-center justify-between">
                                    <h2 className="text-lg font-semibold">Customer account</h2>
                                    <button
                                        type="button"
                                        onClick={() => setIsRegisterMode((currentMode) => !currentMode)}
                                        className="text-xs font-semibold uppercase tracking-wide text-teal-700"
                                    >
                                        {isRegisterMode ? "Switch to login" : "Switch to register"}
                                    </button>
                                </div>

                                {authCustomer ? (
                                    <div className="space-y-3 text-sm">
                                        <p className="font-medium text-slate-800">Signed in as {authCustomer.name}</p>
                                        <p className="text-slate-500">{authCustomer.email}</p>
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="rounded-lg border border-slate-300 px-3 py-2 text-slate-700"
                                        >
                                            Logout
                                        </button>
                                    </div>
                                ) : (
                                    <form className="space-y-3" onSubmit={handleAuthSubmit}>
                                        {isRegisterMode ? (
                                            <input
                                                value={authForm.name}
                                                onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })}
                                                required
                                                placeholder="Full name"
                                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-500"
                                            />
                                        ) : null}

                                        <input
                                            type="email"
                                            value={authForm.email}
                                            onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })}
                                            required
                                            placeholder="Email"
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-500"
                                        />

                                        <input
                                            type="password"
                                            value={authForm.password}
                                            onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })}
                                            required
                                            placeholder="Password"
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-500"
                                        />

                                        {isRegisterMode ? (
                                            <>
                                                <input
                                                    value={authForm.address}
                                                    onChange={(event) => setAuthForm({ ...authForm, address: event.target.value })}
                                                    required
                                                    placeholder="Address"
                                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-500"
                                                />
                                                <input
                                                    value={authForm.phone}
                                                    onChange={(event) => setAuthForm({ ...authForm, phone: event.target.value })}
                                                    required
                                                    placeholder="Phone"
                                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-500"
                                                />
                                            </>
                                        ) : null}

                                        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
                                            <div className="mb-3 flex items-center justify-between gap-2">
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-900">OAuth preview</p>
                                                    <p className="text-xs text-slate-500">Design placeholder for a future auth rollout.</p>
                                                </div>
                                                <span className="rounded-full bg-slate-200 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                                                    Coming soon
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                                <button
                                                    type="button"
                                                    disabled
                                                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-500 opacity-70"
                                                >
                                                    Continue with Google
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled
                                                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-500 opacity-70"
                                                >
                                                    Continue with GitHub
                                                </button>
                                            </div>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={authLoading}
                                            className="w-full rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                                        >
                                            {authLoading ? "Please wait..." : isRegisterMode ? "Register and login" : "Login"}
                                        </button>

                                        {authError ? <p className="text-sm text-red-600">{authError}</p> : null}
                                    </form>
                                )}
                            </section>

                            <section className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm backdrop-blur-sm">
                                <h2 className="text-lg font-semibold">Cart summary</h2>
                                <p className="mt-1 text-sm text-slate-500">{cartItemCount} items selected</p>

                                <div className="mt-4 space-y-2">
                                    {cartItems.length === 0 ? (
                                        <p className="text-sm text-slate-500">No products added yet.</p>
                                    ) : (
                                        cartItems.map((item) => (
                                            <div key={item.product.product_id} className="flex items-center justify-between text-sm">
                                                <span className="text-slate-700">
                                                    {item.product.name} x {item.quantity}
                                                </span>
                                                <span className="font-semibold">Rs. {item.lineTotal.toFixed(2)}</span>
                                            </div>
                                        ))
                                    )}
                                </div>

                                <div className="mt-4 border-t border-slate-200 pt-3 text-sm font-semibold">
                                    Total: Rs. {cartTotal.toFixed(2)}
                                </div>
                            </section>

                            <section className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm backdrop-blur-sm">
                                <h2 className="text-lg font-semibold">Delivery and payment</h2>
                                <div className="mt-4 space-y-3">
                                    <input
                                        value={deliveryForm.delivery_address}
                                        onChange={(event) =>
                                            setDeliveryForm({
                                                ...deliveryForm,
                                                delivery_address: event.target.value,
                                            })
                                        }
                                        required
                                        placeholder="Delivery address"
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-500"
                                    />
                                    <LocationPicker
                                        selectedPosition={
                                            deliveryForm.delivery_lat !== null && deliveryForm.delivery_lon !== null
                                                ? {
                                                    lat: deliveryForm.delivery_lat,
                                                    lng: deliveryForm.delivery_lon,
                                                }
                                                : null
                                        }
                                        onLocationChange={(position) =>
                                            setDeliveryForm({
                                                ...deliveryForm,
                                                delivery_lat: Number(position.lat.toFixed(6)),
                                                delivery_lon: Number(position.lng.toFixed(6)),
                                            })
                                        }
                                        onCurrentLocationChange={(position) =>
                                            setDeliveryForm({
                                                ...deliveryForm,
                                                delivery_address: formatCoordinatesLabel(position),
                                                delivery_lat: Number(position.lat.toFixed(6)),
                                                delivery_lon: Number(position.lng.toFixed(6)),
                                            })
                                        }
                                    />
                                    <div className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-600">
                                        {deliveryForm.delivery_lat !== null && deliveryForm.delivery_lon !== null
                                            ? `Selected: ${deliveryForm.delivery_lat}, ${deliveryForm.delivery_lon}`
                                            : "No location selected"}
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <select
                                            value={deliveryForm.payment_type}
                                            onChange={(event) =>
                                                setDeliveryForm({
                                                    ...deliveryForm,
                                                    payment_type: event.target.value,
                                                })
                                            }
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-500"
                                        >
                                            <option value="cash_on_delivery">cash_on_delivery</option>
                                            <option value="online">online</option>
                                        </select>
                                        <select
                                            value={deliveryForm.payment_status}
                                            onChange={(event) =>
                                                setDeliveryForm({
                                                    ...deliveryForm,
                                                    payment_status: event.target.value,
                                                })
                                            }
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-500"
                                        >
                                            <option value="pending">pending</option>
                                            <option value="paid">paid</option>
                                        </select>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handlePlaceOrder}
                                        disabled={orderLoading || !authToken}
                                        className="w-full rounded-lg bg-teal-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-teal-500 disabled:opacity-50"
                                    >
                                        {orderLoading ? "Placing order..." : authToken ? "Place order" : "Login to place order"}
                                    </button>

                                    {!authToken ? (
                                        <p className="text-xs text-amber-700">Customer login is required only to place the order.</p>
                                    ) : null}

                                    {orderError ? <p className="text-sm text-red-600">{orderError}</p> : null}
                                    {orderSuccess ? <p className="text-sm text-emerald-700">{orderSuccess}</p> : null}
                                </div>
                            </section>
                        </aside>
                    </div>
                ) : null}
            </div>
        </main>
    );
}

export default App;
