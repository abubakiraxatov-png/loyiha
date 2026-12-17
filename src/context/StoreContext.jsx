import { createContext, useContext, useEffect, useState } from "react";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem("kitobrus_lang") || "uz");
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("kitobrus_cart") || "[]");
    } catch {
      return [];
    }
  });
  const [orders, setOrders] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("kitobrus_orders") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("kitobrus_lang", lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem("kitobrus_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("kitobrus_orders", JSON.stringify(orders));
  }, [orders]);

  const toggleLang = () => setLang((prev) => (prev === "uz" ? "ru" : "uz"));

  const addToCart = (book) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === book.id);
      if (existing) {
        return prev.map((item) =>
          item.id === book.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...book, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const placeOrder = (customer) => {
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const newOrder = {
      id: "KR-" + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toLocaleDateString("uz-UZ"),
      items: cart,
      total,
      customer
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    return newOrder;
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <StoreContext.Provider
      value={{
        lang,
        toggleLang,
        cart,
        cartCount,
        cartTotal,
        addToCart,
        updateQty,
        removeFromCart,
        orders,
        placeOrder
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
