import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";

const CART_STORAGE_KEY = "ordering-client-cart";

type CartState = Record<number, number>;

type CartAction =
  | { type: "set_quantity"; productId: number; quantity: number }
  | { type: "clear" }
  | { type: "hydrate"; cart: CartState };

interface CartContextValue {
  cart: CartState;
  setItemQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const readStoredCart = (): CartState => {
  if (typeof window === "undefined") {
    return {};
  }

  const storedCart = window.localStorage.getItem(CART_STORAGE_KEY);
  if (!storedCart) {
    return {};
  }

  try {
    const parsed = JSON.parse(storedCart) as Record<string, number>;
    return Object.entries(parsed).reduce<CartState>((cart, [productId, quantity]) => {
      cart[Number(productId)] = quantity;
      return cart;
    }, {});
  } catch {
    window.localStorage.removeItem(CART_STORAGE_KEY);
    return {};
  }
};

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case "hydrate":
      return action.cart;
    case "clear":
      return {};
    case "set_quantity": {
      if (action.quantity <= 0) {
        const { [action.productId]: _removed, ...remaining } = state;
        return remaining;
      }

      return {
        ...state,
        [action.productId]: action.quantity,
      };
    }
    default:
      return state;
  }
};

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, dispatch] = useReducer(cartReducer, {}, readStoredCart);

  useEffect(() => {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      setItemQuantity: (productId, quantity) => {
        dispatch({ type: "set_quantity", productId, quantity });
      },
      clearCart: () => {
        dispatch({ type: "clear" });
      },
    }),
    [cart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }

  return context;
}