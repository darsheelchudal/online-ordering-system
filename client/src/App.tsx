import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import CategoryList from "./pages/CategoryList";
import ProductList from "./pages/ProductList";
import CartDrawer from "./components/CartDrawer";
import { getCategories } from "./services/categoryService";
import { cancelCustomerOrder, createOrder, getCustomerOrders } from "./services/orderService";
import { getProducts, getRecommendedProducts } from "./services/productService";
import { useCart } from "./context/CartContext";
import { useCustomerSession } from "./hooks/useCustomerSession";
import type { CustomerAuthFormValues } from "./types/auth";
import type { Category } from "./types/category";
import type { Product } from "./types/product";
import { getProductStock } from "./utils/product";
import MyOrders from "./components/MyOrders";
import type { CustomerOrder } from "./types/order";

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

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{7,15}$/;
const SEARCH_STORAGE_KEY = "ordering-client-search";
const RECOMMENDATION_QUERY_STORAGE_KEY = "ordering-client-recommendation-query";

function App() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [recommendationLoading, setRecommendationLoading] = useState(false);
  const [recommendationError, setRecommendationError] = useState<string | null>(null);
  const recommendationRequestRef = useRef(0);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | "all">("all");
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [searchQuery, setSearchQuery] = useState(() => {
    if (typeof window === "undefined") {
      return "";
    }

    return window.localStorage.getItem(SEARCH_STORAGE_KEY) ?? "";
  });
  const [recommendationQuery, setRecommendationQuery] = useState(() => {
    if (typeof window === "undefined") {
      return "";
    }

    return window.localStorage.getItem(RECOMMENDATION_QUERY_STORAGE_KEY)
      ?? window.localStorage.getItem(SEARCH_STORAGE_KEY)
      ?? "";
  });
  const { cart, setItemQuantity, clearCart } = useCart();

  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  // Auth Modal State
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [authForm, setAuthForm] = useState<CustomerAuthFormValues>(initialAuthForm);
  const [localAuthError, setLocalAuthError] = useState<string | null>(null);
  const { authToken, authCustomer, authError, authLoading, submitAuth, logout } = useCustomerSession();
  const [customerOrders, setCustomerOrders] = useState<CustomerOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Cart Drawer State
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Delivery & Order State
  const [deliveryForm, setDeliveryForm] = useState<DeliveryFormState>(initialDeliveryForm);
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);
  const acceptedOrders = customerOrders.filter((order) => order.status.toLowerCase() === "accepted" && order.delivery_person_name);

  const fetchCatalogData = async () => {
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

  const handleInvalidCustomerSession = (error: unknown) => {
    if ((error as { status?: number }).status !== 401) {
      return false;
    }

    logout();
    setCustomerOrders([]);
    setOrdersError("Your session has expired. Please sign in again.");
    setIsAuthModalOpen(true);
    return true;
  };

  const loadRecommendations = (query: string) => {
    const requestId = recommendationRequestRef.current + 1;
    recommendationRequestRef.current = requestId;
    setRecommendationLoading(true);
    setRecommendationError(null);
    setRecommendedProducts([]);

    void getRecommendedProducts(query)
      .then((recommendations) => {
        if (recommendationRequestRef.current === requestId) {
          setRecommendedProducts(recommendations);
        }
      })
      .catch(() => {
        if (recommendationRequestRef.current === requestId) {
          setRecommendedProducts([]);
          setRecommendationError("We could not load similar products. Please try again.");
        }
      })
      .finally(() => {
        if (recommendationRequestRef.current === requestId) {
          setRecommendationLoading(false);
        }
      });
  };

  useEffect(() => {
    fetchCatalogData();
  }, []);

  useEffect(() => {
    const query = searchQuery.trim();
    if (query) {
      window.localStorage.setItem(SEARCH_STORAGE_KEY, query);
    } else {
      window.localStorage.removeItem(SEARCH_STORAGE_KEY);
    }

  }, [searchQuery]);

  useEffect(() => {
    const query = recommendationQuery.trim();
    if (query) {
      loadRecommendations(query);
    }
  }, []);

  useEffect(() => {
    if (!authToken) {
      setCustomerOrders([]);
      return;
    }

    setOrdersLoading(true);
    setOrdersError(null);
    const loadOrders = () => getCustomerOrders(authToken)
      .then(setCustomerOrders)
      .catch((error) => {
        if (!handleInvalidCustomerSession(error)) {
          setOrdersError((error as Error).message);
        }
      })
      .finally(() => setOrdersLoading(false));
    void loadOrders();
    const interval = window.setInterval(() => void loadOrders(), 15000);
    return () => window.clearInterval(interval);
  }, [authToken]);

  const categoryNameById = useMemo(() => {
    return categories.reduce<Record<number, string>>((accumulator, category) => {
      accumulator[category.category_id] = category.name;
      return accumulator;
    }, {});
  }, [categories]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        selectedCategoryId === "all" || product.category_id === selectedCategoryId;
      const matchesSearch =
        !searchQuery.trim() ||
        product.name.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase().trim());
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategoryId, searchQuery]);

  const cartItems = useMemo(() => {
    return products
      .filter((product) => (cart[product.product_id] ?? 0) > 0)
      .map((product) => {
        const quantity = cart[product.product_id] ?? 0;
        return {
          product,
          quantity,
          lineTotal: Number(product.price) * quantity,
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

  const removeItem = (productId: number) => {
    updateCartQuantity(productId, 0);
  };

  // Real-time client side validation check
  const authValidationErrors = useMemo(() => {
    const errors: Record<string, string> = {};

    if (!EMAIL_REGEX.test(authForm.email.trim())) {
      errors.email = "Please enter a valid email format (e.g. user@example.com)";
    }

    if (authForm.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }

    if (isRegisterMode) {
      if (!authForm.name.trim() || authForm.name.trim().length < 2) {
        errors.name = "Full name is required (at least 2 characters)";
      }
      if (!authForm.address.trim()) {
        errors.address = "Delivery address is required";
      }
      if (!PHONE_REGEX.test(authForm.phone.trim())) {
        errors.phone = "Valid phone number required (7 to 15 digits)";
      }
    }

    return errors;
  }, [authForm, isRegisterMode]);

  const isAuthFormValid = useMemo(() => {
    return Object.keys(authValidationErrors).length === 0;
  }, [authValidationErrors]);

  const handleAuthSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLocalAuthError(null);
    setOrderSuccess(null);

    if (!isAuthFormValid) {
      setLocalAuthError("Please fix validation errors before submitting.");
      return;
    }

    try {
      await submitAuth(authForm, isRegisterMode);
      setAuthForm(initialAuthForm);
      setIsAuthModalOpen(false);
    } catch (err: any) {
      setLocalAuthError(err.message || "Authentication failed.");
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
      setIsAuthModalOpen(true);
      return;
    }

    if (cartItems.length === 0) {
      setOrderError("Your cart is empty. Add at least one item.");
      return;
    }

    if (!deliveryForm.delivery_address.trim()) {
      setOrderError("Please enter a valid delivery address.");
      return;
    }

    if (deliveryForm.delivery_lat === null || deliveryForm.delivery_lon === null) {
      setOrderError("Please select your delivery location on the map.");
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
          delivery_address: deliveryForm.delivery_address,
          delivery_lat: deliveryForm.delivery_lat,
          delivery_lon: deliveryForm.delivery_lon,
        },
        authToken
      );

      setOrderSuccess(`Order placed successfully! Order ID: #${response.data.order_id}`);
      const latestOrders = await getCustomerOrders(authToken);
      setCustomerOrders(latestOrders);
      clearCart();
      // Refetch catalog to show updated stock levels!
      fetchCatalogData();
    } catch (error) {
      if (!handleInvalidCustomerSession(error)) {
        setOrderError((error as Error).message);
      }
    } finally {
      setOrderLoading(false);
    }
  };

  const handleCancelOrder = async (orderId: number) => {
    if (!authToken) return;
    try {
      const response = await cancelCustomerOrder(orderId, authToken);
      setCustomerOrders((orders) => orders.map((order) =>
        order.order_id === orderId ? {...order, status: response.data.status} : order
      ));
    } catch (error) {
      if (!handleInvalidCustomerSession(error)) {
        setOrdersError((error as Error).message);
      }
    }
  };

  const handleHomeClick = () => {
    const query = searchQuery.trim() || recommendationQuery.trim();
    setSearchQuery("");
    setSelectedCategoryId("all");
    setShowRecommendations(true);

    if (query) {
      setRecommendationQuery(query);
      window.localStorage.setItem(RECOMMENDATION_QUERY_STORAGE_KEY, query);
      loadRecommendations(query);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRecommendClick = () => {
    const query = searchQuery.trim() || recommendationQuery.trim();
    if (!query) {
      return;
    }

    setSearchQuery("");
    setSelectedCategoryId("all");
    setRecommendationQuery(query);
    window.localStorage.setItem(RECOMMENDATION_QUERY_STORAGE_KEY, query);
    setShowRecommendations(true);
    loadRecommendations(query);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col font-sans">
      {/* Top Glassmorphic Navigation Bar */}
      <header className="sticky top-0 z-40 glass-nav shadow-xs">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            {/* Logo */}
            <button
              type="button"
              onClick={handleHomeClick}
              aria-label="Go to QuickOrder home"
              className="flex items-center gap-3 text-left"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-teal-600 to-emerald-400 text-white font-black text-xl shadow-lg shadow-teal-500/20">
                ⚡
              </div>
              <div>
                <span className="text-xl font-extrabold text-slate-900 tracking-tight font-heading block leading-none">
                  QuickOrder<span className="text-teal-600">.</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Gadget Delivery
                </span>
              </div>
            </button>

            {/* Quick Search Bar */}
            <div className="hidden md:flex flex-1 max-w-xl items-center gap-2">
              <div className="relative w-full">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  🔍
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    const nextQuery = e.target.value;
                    setSearchQuery(nextQuery);
                    setShowRecommendations(!nextQuery.trim());
                  }}
                  placeholder="Search electronics, fashion, home, fitness, gadgets..."
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 py-2 pl-9 pr-4 text-xs outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20"
                />
                {searchQuery && (
                  <button
                    onClick={handleHomeClick}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-xs text-slate-400 hover:text-slate-600"
                  >
                    ✕
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={handleRecommendClick}
                disabled={recommendationLoading || !(searchQuery.trim() || recommendationQuery.trim())}
                className="shrink-0 rounded-2xl bg-teal-600 px-3 py-2 text-[11px] font-bold text-white shadow-sm transition hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {recommendationLoading ? "Finding..." : "Recommend me similar product"}
              </button>
            </div>

            {/* User Account & Cart Buttons */}
            <div className="flex items-center gap-3">
              {authCustomer ? (
                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex flex-col items-end">
                    <span className="text-xs font-bold text-slate-900">{authCustomer.name}</span>
                    <span className="text-[10px] text-teal-700 font-medium">{authCustomer.email}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 transition"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-slate-800 transition"
                >
                  Customer Login
                </button>
              )}

              {authCustomer && (
                <button
                  type="button"
                  onClick={() => document.getElementById("customer-orders")?.scrollIntoView({ behavior: "smooth" })}
                  className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-800"
                >
                  <span>📦</span>
                  <span className="hidden sm:inline">Orders</span>
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-[11px] font-extrabold text-slate-700">
                    {customerOrders.length}
                  </span>
                </button>
              )}

              {authCustomer && (
                <div className="relative">
                  <button type="button" onClick={() => setNotificationsOpen((open) => !open)} aria-label="Delivery notifications" className="relative flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white text-lg shadow-xs transition hover:border-teal-300">
                    🔔
                    {acceptedOrders.length > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{acceptedOrders.length}</span>}
                  </button>
                  {notificationsOpen && <div className="absolute right-0 top-12 z-50 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                    <p className="text-sm font-extrabold text-slate-900">Delivery notifications</p>
                    {acceptedOrders.length === 0 ? <p className="mt-3 text-xs text-slate-500">No accepted trips yet.</p> : acceptedOrders.map((order) => <button key={order.order_id} type="button" onClick={() => { setNotificationsOpen(false); document.getElementById("customer-orders")?.scrollIntoView({ behavior: "smooth" }); }} className="mt-3 block w-full rounded-xl bg-teal-50 p-3 text-left text-xs font-semibold text-teal-800">{order.delivery_person_name} is handling your trip and is {order.deliveryperson_distance_km == null ? "currently nearby" : `${Number(order.deliveryperson_distance_km).toFixed(1)} km away`}. With no traffic, arrival is approximately {order.deliveryperson_eta_minutes ?? (order.deliveryperson_distance_km == null ? "a few" : Math.max(1, Math.ceil(Number(order.deliveryperson_distance_km) / 25 * 60)))} minutes.</button>)}
                  </div>}
                </div>
              )}

              {/* Cart Drawer Trigger */}
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="relative flex items-center gap-2 rounded-2xl bg-teal-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-teal-600/25 transition hover:bg-teal-500 active:scale-95"
              >
                <span>🛒</span>
                <span className="hidden sm:inline">Cart</span>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-extrabold text-teal-800">
                  {cartItemCount}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <div className="mt-3 flex gap-2 md:hidden">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowRecommendations(false);
              }}
              placeholder="Search laptops, phones, tablets, audio..."
              className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs outline-none focus:border-teal-500"
            />
            <button
              type="button"
              onClick={handleRecommendClick}
              disabled={recommendationLoading || !(searchQuery.trim() || recommendationQuery.trim())}
              className="shrink-0 rounded-2xl bg-teal-600 px-3 py-2 text-[11px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {recommendationLoading ? "Finding..." : "Recommend"}
            </button>
          </div>
        </div>
      </header>

      {/* Main Body Layout */}
      <main className="flex-1 mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-8">
        {/* Modern Hero Section */}
        <section className="relative overflow-hidden rounded-3xl bg-slate-900 text-white shadow-xl">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,#0d9488,transparent_50%),radial-gradient(ellipse_at_bottom_left,#6366f1,transparent_40%)] opacity-40" />
          
          <div className="relative z-10 p-6 sm:p-10 lg:p-12 max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-teal-500/20 border border-teal-400/30 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-teal-300 backdrop-blur-md">
              📦 Premium Products & Direct Order Fulfillment
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight text-white font-heading">
              Discover Quality Products <span className="text-teal-400">Delivered Fast</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl">
              Order top-tier electronics, fashion apparel, home essentials, and lifestyle accessories with real-time stock tracking.
            </p>

            <div className="pt-2 flex flex-wrap gap-4 text-xs font-semibold text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="text-teal-400 text-sm">✓</span> Express Doorstep Delivery
              </span>
              <span className="flex items-center gap-1.5">
                <span className="text-teal-400 text-sm">✓</span> Real-Time Stock Engine
              </span>
              <span className="flex items-center gap-1.5">
                <span className="text-teal-400 text-sm">✓</span> Secure Cash & Online Payments
              </span>
            </div>
          </div>
        </section>

        {/* Loading & Catalog Error State */}
        {loadingCatalog && (
          <div className="py-16 text-center text-slate-500 space-y-3">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-teal-600" />
            <p className="text-sm font-semibold">Loading gourmet catalog...</p>
          </div>
        )}

        {catalogError && (
          <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-600 font-medium">
            ⚠️ Failed to load catalog: {catalogError}
          </div>
        )}

        {/* Main Catalog View */}
        {!loadingCatalog && !catalogError && (
          <div className="space-y-6">
            {showRecommendations && recommendationQuery && (
              <section className="space-y-4" aria-labelledby="recommended-products-heading">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
                      Since you searched for &quot;{recommendationQuery}&quot;
                    </p>
                    <h2 id="recommended-products-heading" className="mt-1 text-xl font-extrabold text-slate-900 font-heading">
                      Here are related products recommended for you
                    </h2>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">Cosine similarity matches</span>
                </div>
                {recommendationLoading && (
                  <div className="rounded-2xl border border-teal-100 bg-teal-50 p-4 text-sm font-semibold text-teal-700">
                    Finding products similar to &quot;{recommendationQuery}&quot;...
                  </div>
                )}
                {recommendationError && !recommendationLoading && (
                  <div className="rounded-2xl border border-red-100 bg-red-50 p-4 text-sm font-semibold text-red-600">
                    {recommendationError}
                  </div>
                )}
                {!recommendationLoading && !recommendationError && recommendedProducts.length === 0 && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-600">
                    No similar products were found for this search.
                  </div>
                )}
                {!recommendationLoading && !recommendationError && recommendedProducts.length > 0 && (
                  <ProductList
                    products={recommendedProducts}
                    cart={cart}
                    categoryNameById={categoryNameById}
                    onIncrease={increaseItem}
                    onDecrease={decreaseItem}
                  />
                )}
              </section>
            )}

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
          </div>
        )}
        {authCustomer && (
          <div id="customer-orders">
            <MyOrders
              orders={customerOrders}
              loading={ordersLoading}
              error={ordersError}
              onCancelOrder={handleCancelOrder}
            />
          </div>
        )}
      </main>

      {/* Slide-over Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        cartTotal={cartTotal}
        onIncrease={increaseItem}
        onDecrease={decreaseItem}
        onQuantityChange={updateCartQuantity}
        onRemove={removeItem}
        onClearCart={clearCart}
        deliveryForm={deliveryForm}
        onDeliveryFormChange={setDeliveryForm}
        onPlaceOrder={handlePlaceOrder}
        orderLoading={orderLoading}
        orderError={orderError}
        orderSuccess={orderSuccess}
        authToken={authToken}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      {/* Customer Registration & Login Modal */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setIsAuthModalOpen(false)}
          />

          <div className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-slate-200 z-10">
            <button
              onClick={() => setIsAuthModalOpen(false)}
              className="absolute top-4 right-4 rounded-lg p-1 text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>

            <div className="mb-6">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Customer Portal
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 font-heading mt-1">
                {isRegisterMode ? "Create Customer Account" : "Sign In to Order"}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {isRegisterMode
                  ? "Register to save delivery addresses and place orders instantly."
                  : "Welcome back! Enter your email and password to continue."}
              </p>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {isRegisterMode && (
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Full Name</label>
                  <input
                    type="text"
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    placeholder="John Customer"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                  />
                  {authValidationErrors.name && (
                    <span className="text-[11px] font-semibold text-red-500 block mt-1">
                      ⚠️ {authValidationErrors.name}
                    </span>
                  )}
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Email Address</label>
                <input
                  type="email"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                />
                {authValidationErrors.email && (
                  <span className="text-[11px] font-semibold text-red-500 block mt-1">
                    ⚠️ {authValidationErrors.email}
                  </span>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Password</label>
                <input
                  type="password"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                />
                {authValidationErrors.password && (
                  <span className="text-[11px] font-semibold text-red-500 block mt-1">
                    ⚠️ {authValidationErrors.password}
                  </span>
                )}
              </div>

              {isRegisterMode && (
                <>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Delivery Address</label>
                    <input
                      type="text"
                      value={authForm.address}
                      onChange={(e) => setAuthForm({ ...authForm, address: e.target.value })}
                      placeholder="Street address, city"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                    />
                    {authValidationErrors.address && (
                      <span className="text-[11px] font-semibold text-red-500 block mt-1">
                        ⚠️ {authValidationErrors.address}
                      </span>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={authForm.phone}
                      onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                      placeholder="+1-555-0199 or 9800000000"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                    />
                    {authValidationErrors.phone && (
                      <span className="text-[11px] font-semibold text-red-500 block mt-1">
                        ⚠️ {authValidationErrors.phone}
                      </span>
                    )}
                  </div>
                </>
              )}

              {(localAuthError || authError) && (
                <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-600">
                  {localAuthError || authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading || !isAuthFormValid}
                className="w-full rounded-xl bg-teal-600 py-3 text-xs font-bold text-white shadow-lg transition hover:bg-teal-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {authLoading
                  ? "Processing..."
                  : isRegisterMode
                  ? "Register & Sign In"
                  : "Sign In"}
              </button>
            </form>

            <div className="mt-4 pt-4 border-t border-slate-100 text-center">
              <button
                type="button"
                onClick={() => {
                  setIsRegisterMode(!isRegisterMode);
                  setLocalAuthError(null);
                }}
                className="text-xs font-bold text-teal-700 hover:underline"
              >
                {isRegisterMode
                  ? "Already have an account? Sign In"
                  : "Don't have an account? Register here"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
