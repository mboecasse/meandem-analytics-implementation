"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { hasAnalyticsConsent } from "./utils/analytics";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
};

const CartContext = createContext<{
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, "quantity">) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
} | undefined>(undefined);


export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);

  // Hydrate cart from localStorage on mount (client only)
  useEffect(() => {
    const stored = window.localStorage.getItem('cart');
    if (stored) setCart(JSON.parse(stored));
  }, []);

  useEffect(() => {
    window.localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // Function to send add to cart analytics event to all endpoints
  async function sendAddToCartAnalytics(item: Omit<CartItem, "quantity">) {
    // Check if user has given consent
    if (!hasAnalyticsConsent()) {
      console.log('Analytics blocked: No user consent');
      return;
    }

    const pageUrl = typeof window !== 'undefined' ? window.location.href : '';

    // Prepare different payloads for each endpoint (they have different schemas)
    const payloads = {
      gtm: {
        event_type: 'add_to_cart',
        page_url: pageUrl,
        product_id: item.id,
        quantity_added: 1
      },
      algolia: {
        event_type: 'add_to_cart',
        page_url: pageUrl,
        id: item.id,
        qty_added: 1
      },
      ometria: {
        event_type: 'add_to_cart',
        page_url: pageUrl,
        item_id: item.id,
        count_added: 1
      },
      secure: {
        event_type: 'add_to_cart',
        page_url: pageUrl,
        product_id: item.id,
        quantity_added: 1
      }
    };

    // Send to GTM endpoint
    fetch('http://localhost:4000/collect/gtm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payloads.gtm)
    })
    .then(res => res.ok ? console.log('Add to cart sent to GTM') : console.error('GTM failed:', res.status))
    .catch(err => console.error('GTM error:', err));

    // Send to Algolia endpoint
    fetch('http://localhost:4000/collect/algolia', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payloads.algolia)
    })
    .then(res => res.ok ? console.log('Add to cart sent to Algolia') : console.error('Algolia failed:', res.status))
    .catch(err => console.error('Algolia error:', err));

    // Send to Ometria endpoint
    fetch('http://localhost:4000/collect/ometria', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payloads.ometria)
    })
    .then(res => res.ok ? console.log('Add to cart sent to Ometria') : console.error('Ometria failed:', res.status))
    .catch(err => console.error('Ometria error:', err));

    // Send to secure endpoint via API route
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payloads.secure)
    })
    .then(res => res.ok ? console.log('Add to cart sent to secure endpoint') : console.error('Secure endpoint failed:', res.status))
    .catch(err => console.error('Secure endpoint error:', err));
  }

  function addToCart(item: Omit<CartItem, "quantity">) {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });

    // Send analytics event (non-blocking)
    sendAddToCartAnalytics(item);
  }

  function removeFromCart(id: string) {
    setCart(prev => prev.filter(i => i.id !== id));
  }

  function clearCart() {
    setCart([]);
  }

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}
