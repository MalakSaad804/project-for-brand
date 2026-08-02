"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { api, getError } from "@/lib/client-api";

/* ─── Types ─── */
interface User {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  role: string;
  avatar: string | null;
  addresses: unknown;
}

interface CartProduct {
  id: number;
  name: string;
  slug: string;
  price: number;
  oldPrice: number | null;
  stock: number;
  images: Array<{ url: string; alt?: string }>;
  sizes: string[];
  colors: Array<{ name: string; hex: string }>;
  category: { name: string; slug: string } | null;
  [key: string]: unknown;
}

interface CartItem {
  id: number | string;
  product: CartProduct | null;
  size: string | null;
  color: string | null;
  quantity: number;
}

interface Cart {
  items: CartItem[];
}

/* ─── Auth Context ─── */
interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (payload: { identifier: string; password: string }) => Promise<void>;
  register: (payload: {
    name: string;
    phone: string;
    email?: string;
    password: string;
  }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => {},
  register: async () => {},
  logout: () => {},
});

/* ─── Cart Context ─── */
interface CartContextType {
  cart: Cart;
  count: number;
  add: (
    product: CartProduct,
    options?: { size?: string; color?: string; quantity?: number }
  ) => Promise<void>;
  update: (item: CartItem, quantity: number) => Promise<void>;
  remove: (item: CartItem) => Promise<void>;
  reload: () => Promise<void>;
}

const CartContext = createContext<CartContextType>({
  cart: { items: [] },
  count: 0,
  add: async () => {},
  update: async () => {},
  remove: async () => {},
  reload: async () => {},
});

/* ─── Toast Context ─── */
interface ToastContextType {
  toast: (message: string, type?: "success" | "error") => void;
}

const ToastContext = createContext<ToastContextType>({
  toast: () => {},
});

/* ─── Toast Provider ─── */
function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<
    Array<{ id: number; message: string; type: string }>
  >([]);

  const toast = (message: string, type: "success" | "error" = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        style={{
          position: "fixed",
          top: 20,
          right: 20,
          zIndex: 9999,
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            style={{
              padding: "12px 20px",
              background: t.type === "error" ? "#c0392b" : "#5a3e2b",
              color: "#fff",
              borderRadius: 8,
              fontSize: "0.85rem",
              boxShadow: "0 8px 30px rgba(0,0,0,.15)",
              animation: "fadeIn .3s ease",
              maxWidth: 360,
            }}
          >
            {t.message}
          </div>
        ))}
      </div>
      <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); }}`}</style>
    </ToastContext.Provider>
  );
}

/* ─── Auth Provider ─── */
function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("laloona_token");
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get("/auth/me")
      .then((res) => {
        if (res.ok) {
          setUser(res.data.user as User);
        } else {
          localStorage.removeItem("laloona_token");
          localStorage.removeItem("laloona_user");
        }
      })
      .catch(() => {
        localStorage.removeItem("laloona_token");
        localStorage.removeItem("laloona_user");
      })
      .finally(() => setLoading(false));
  }, []);

  const saveAuth = (token: string, account: User) => {
    localStorage.setItem("laloona_token", token);
    localStorage.setItem("laloona_user", JSON.stringify(account));
    setUser(account);
  };

  const login = async (payload: { identifier: string; password: string }) => {
    const res = await api.post("/auth/login", payload);
    if (!res.ok) throw new Error(getError(res));
    saveAuth(res.data.token as string, res.data.user as User);
  };

  const register = async (payload: {
    name: string;
    phone: string;
    email?: string;
    password: string;
  }) => {
    const res = await api.post("/auth/register", payload);
    if (!res.ok) throw new Error(getError(res));
    saveAuth(res.data.token as string, res.data.user as User);
  };

  const logout = () => {
    localStorage.removeItem("laloona_token");
    localStorage.removeItem("laloona_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/* ─── Cart Provider ─── */
function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = useState<Cart>({ items: [] });

  const reload = async () => {
    if (!user) {
      const stored = localStorage.getItem("laloona_guest_cart");
      setCart(stored ? JSON.parse(stored) : { items: [] });
      return;
    }
    try {
      const res = await api.get("/cart");
      if (res.ok) setCart(res.data.cart as Cart);
    } catch {
      setCart({ items: [] });
    }
  };

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const saveGuestCart = (nextCart: Cart) => {
    localStorage.setItem("laloona_guest_cart", JSON.stringify(nextCart));
    setCart(nextCart);
  };

  const add = async (
    product: CartProduct,
    options?: { size?: string; color?: string; quantity?: number }
  ) => {
    const size = options?.size || product.sizes?.[0] || "";
    const color = options?.color || product.colors?.[0]?.name || "";
    const quantity = options?.quantity || 1;

    if (!user) {
      const existing = cart.items.find(
        (item) =>
          (item.product as CartProduct)?.id === product.id &&
          item.size === size &&
          item.color === color
      );

      const items = existing
        ? cart.items.map((item) =>
            item === existing
              ? { ...item, quantity: item.quantity + quantity }
              : item
          )
        : [
            ...cart.items,
            {
              id: `${product.id}-${size}-${color}`,
              product,
              size,
              color,
              quantity,
            },
          ];

      saveGuestCart({ items });
      return;
    }

    const res = await api.post("/cart/items", {
      productId: product.id,
      size,
      color,
      quantity,
    });
    if (res.ok) setCart(res.data.cart as Cart);
  };

  const update = async (item: CartItem, quantity: number) => {
    if (!user) {
      saveGuestCart({
        items: cart.items.map((entry) =>
          entry.id === item.id ? { ...entry, quantity } : entry
        ),
      });
      return;
    }

    const res = await api.patch(`/cart/items/${item.id}`, { quantity });
    if (res.ok) setCart(res.data.cart as Cart);
  };

  const remove = async (item: CartItem) => {
    if (!user) {
      saveGuestCart({
        items: cart.items.filter((entry) => entry.id !== item.id),
      });
      return;
    }

    const res = await api.delete(`/cart/items/${item.id}`);
    if (res.ok) setCart(res.data.cart as Cart);
  };

  const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, count, add, update, remove, reload }}>
      {children}
    </CartContext.Provider>
  );
}

/* ─── Combined Providers ─── */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>{children}</CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

/* ─── Hooks ─── */
export function useAuth() {
  return useContext(AuthContext);
}

export function useCart() {
  return useContext(CartContext);
}

export function useToast() {
  return useContext(ToastContext);
}

export function money(value: number | string | null | undefined) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export type { User, CartProduct, CartItem, Cart };
