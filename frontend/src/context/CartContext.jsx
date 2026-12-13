import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";

const CART_KEY = "canteen_cart";

const CartContext = createContext(null);

function readStoredCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export default function CartProvider({ children }) {

  const [lines, setLines] = useState(readStoredCart);

  // Mirror of `lines` that reconcile can read synchronously.
  const linesRef = useRef(lines);
  linesRef.current = lines;

  // Keep the bill across a page refresh, the way a real ordering app would.
  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(lines));
    } catch {
      /* storage unavailable — the cart simply stays in memory */
    }
  }, [lines]);

  const addItem = useCallback((item, quantity = 1) => {
    setLines((current) => {
      const existing = current.find((l) => l.item_id === item.id);

      if (existing) {
        return current.map((l) =>
          l.item_id === item.id
            ? { ...l, quantity: l.quantity + quantity }
            : l
        );
      }

      return [
        ...current,
        {
          item_id: item.id,
          item_name: item.item_name,
          price: item.price,
          quantity
        }
      ];
    });
  }, []);

  const changeQuantity = useCallback((itemId, delta) => {
    setLines((current) =>
      current
        .map((l) =>
          l.item_id === itemId ? { ...l, quantity: l.quantity + delta } : l
        )
        .filter((l) => l.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((itemId) => {
    setLines((current) => current.filter((l) => l.item_id !== itemId));
  }, []);

  const clearCart = useCallback(() => setLines([]), []);

  /**
   * Drop anything no longer on the menu and refresh prices from it.
   * Returns the names it removed so the caller can tell the customer.
   *
   * Reads through a ref rather than a `setLines` updater, because an updater
   * runs during the re-render — too late to report back to the caller.
   */
  const reconcile = useCallback((menuItems) => {
    const byId = new Map(menuItems.map((i) => [i.id, i]));
    const current = linesRef.current;

    const removed = current
      .filter((l) => !byId.has(l.item_id))
      .map((l) => l.item_name);

    const stale = current.some(
      (l) => !byId.has(l.item_id) || byId.get(l.item_id).price !== l.price
    );

    if (stale) {
      setLines(
        current
          .filter((l) => byId.has(l.item_id))
          .map((l) => ({ ...l, price: byId.get(l.item_id).price }))
      );
    }

    return removed;
  }, []);

  const totalAmount = useMemo(
    () => lines.reduce((sum, l) => sum + l.price * l.quantity, 0),
    [lines]
  );

  const totalItems = useMemo(
    () => lines.reduce((sum, l) => sum + l.quantity, 0),
    [lines]
  );

  const value = useMemo(
    () => ({
      lines,
      addItem,
      changeQuantity,
      removeItem,
      clearCart,
      reconcile,
      totalAmount,
      totalItems
    }),
    [
      lines,
      addItem,
      changeQuantity,
      removeItem,
      clearCart,
      reconcile,
      totalAmount,
      totalItems
    ]
  );

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
