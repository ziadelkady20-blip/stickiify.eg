import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import {
  translations,
  type Lang,
} from "../lib/i18n";
import {
  products as seedProducts,
  categories as seedCategories,
  sampleOrders as seedOrders,
  sampleRequests as seedRequests,
  registeredUsers as seedUsers,
  type Product,
  type Category,
  type Order,
  type CustomRequest,
  type RegisteredUser,
} from "../lib/mockData";

type CartItem = { productId: string; quantity: number };

type User = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "user" | "admin";
} | null;

type Toast = { id: string; message: string; type: "success" | "error" | "info" };

type AppState = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: any;
  dir: "ltr" | "rtl";
  theme: "light" | "dark";
  toggleTheme: () => void;

  user: User;
  login: (email: string, password: string) => { ok: boolean; message: string };
  register: (name: string, email: string, password: string, phone: string) => { ok: boolean; message: string };
  logout: () => void;
  updateUser: (patch: Partial<NonNullable<User>>) => void;

  cart: CartItem[];
  addToCart: (productId: string, qty?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQty: (productId: string, qty: number) => void;
  clearCart: () => void;

  wishlist: string[];
  toggleWishlist: (productId: string) => void;

  // Products
  products: Product[];
  addProduct: (p: Product) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  // Categories
  categories: Category[];
  addCategory: (c: Category) => void;
  deleteCategory: (id: string) => void;

  // Orders & requests
  orders: Order[];
  customRequests: CustomRequest[];
  createOrder: (o: Omit<Order, "id" | "createdAt" | "history">) => string;
  createRequest: (r: Omit<CustomRequest, "id" | "createdAt">) => void;
  updateOrderStatus: (id: string, status: Order["orderStatus"]) => void;
  updatePaymentStatus: (id: string, status: Order["paymentStatus"]) => void;
  updateRequestStatus: (id: string, status: CustomRequest["status"]) => void;
  updateShippingInfo: (id: string, info: { shippingCompany?: string; trackingNumber?: string; shippingNotes?: string; estimatedDelivery?: string; shippedAt?: string }) => void;

  toasts: Toast[];
  toast: (message: string, type?: Toast["type"]) => void;
  dismissToast: (id: string) => void;
};

const AppContext = createContext<AppState | null>(null);

const LS = {
  lang: "stk_lang",
  theme: "stk_theme",
  user: "stk_user",
  cart: "stk_cart",
  wish: "stk_wish",
  orders: "stk_orders",
  requests: "stk_req",
  products: "stk_products",
  users: "stk_users",
};

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() =>
    loadJSON(LS.lang, "en" as Lang)
  );
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    loadJSON(LS.theme, "light")
  );
  const [user, setUser] = useState<User>(() => loadJSON(LS.user, null));
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>(() =>
    loadJSON(LS.users, seedUsers)
  );
  const [cart, setCart] = useState<CartItem[]>(() => loadJSON(LS.cart, []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    loadJSON(LS.wish, [])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    loadJSON(LS.orders, seedOrders)
  );
  const [customRequests, setRequests] = useState<CustomRequest[]>(() =>
    loadJSON(LS.requests, seedRequests)
  );
  const [products, setProducts] = useState<Product[]>(() =>
    loadJSON(LS.products, seedProducts)
  );
  // Categories (seed + user-added from admin panel)
  const LS_CAT = "stk_categories";
  const [categories, setCategories] = useState<Category[]>(() =>
    loadJSON(LS_CAT, seedCategories)
  );
  useEffect(() => {
    localStorage.setItem(LS_CAT, JSON.stringify(categories));
  }, [categories]);

  const [toasts, setToasts] = useState<Toast[]>([]);

  const t = translations[lang];
  const dir: "ltr" | "rtl" = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    localStorage.setItem(LS.lang, JSON.stringify(lang));
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  useEffect(() => {
    localStorage.setItem(LS.theme, JSON.stringify(theme));
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => localStorage.setItem(LS.user, JSON.stringify(user)), [user]);
  useEffect(() => localStorage.setItem(LS.users, JSON.stringify(registeredUsers)), [registeredUsers]);
  useEffect(() => localStorage.setItem(LS.cart, JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem(LS.wish, JSON.stringify(wishlist)), [wishlist]);
  useEffect(() => localStorage.setItem(LS.orders, JSON.stringify(orders)), [orders]);
  useEffect(() => localStorage.setItem(LS.requests, JSON.stringify(customRequests)), [customRequests]);
  useEffect(() => localStorage.setItem(LS.products, JSON.stringify(products)), [products]);

  const setLang = (l: Lang) => setLangState(l);
  const toggleTheme = () => setTheme((th) => (th === "light" ? "dark" : "light"));

  const login = (email: string, password: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    const found = registeredUsers.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
    );
    if (!found) {
      return { ok: false, message: lang === "ar" ? "البريد الإلكتروني أو كلمة السر غلط" : "Invalid email or password" };
    }
    const u: NonNullable<User> = {
      id: found.id,
      name: found.name,
      email: found.email,
      phone: found.phone,
      role: found.role,
    };
    setUser(u);
    return { ok: true, message: found.role === "admin" ? "Welcome back, Admin" : (lang === "ar" ? "أهلًا بيك!" : "Logged in successfully") };
  };

  const register = (
    name: string,
    email: string,
    password: string,
    phone: string
  ) => {
    if (!name || !email || !password)
      return { ok: false, message: lang === "ar" ? "املأ كل الحقول" : "Fill all fields" };
    const normalizedEmail = email.trim().toLowerCase();
    const exists = registeredUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (exists)
      return { ok: false, message: lang === "ar" ? "البريد الإلكتروني ده مسجل بالفعل" : "This email is already registered" };
    const newUserId = "user-" + Math.random().toString(36).slice(2, 8);
    const newRegistered: RegisteredUser = {
      id: newUserId,
      name,
      email: normalizedEmail,
      phone,
      password,
      role: "user",
    };
    setRegisteredUsers((all) => [...all, newRegistered]);
    const u: NonNullable<User> = {
      id: newUserId,
      name,
      email: normalizedEmail,
      phone,
      role: "user",
    };
    setUser(u);
    return { ok: true, message: lang === "ar" ? "تم إنشاء الحساب" : "Account created" };
  };

  const logout = () => setUser(null);

  const updateUser = (patch: Partial<NonNullable<User>>) =>
    setUser((u) => (u ? { ...u, ...patch } : u));

  const addToCart = (productId: string, qty = 1) => {
    setCart((c) => {
      const found = c.find((i) => i.productId === productId);
      if (found) return c.map((i) => i.productId === productId ? { ...i, quantity: i.quantity + qty } : i);
      return [...c, { productId, quantity: qty }];
    });
  };

  const removeFromCart = (productId: string) =>
    setCart((c) => c.filter((i) => i.productId !== productId));

  const updateQty = (productId: string, qty: number) => {
    if (qty <= 0) return removeFromCart(productId);
    setCart((c) => c.map((i) => i.productId === productId ? { ...i, quantity: qty } : i));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    setWishlist((w) => (w.includes(productId) ? w.filter((id) => id !== productId) : [...w, productId]));
  };

  const createOrder = (o: Omit<Order, "id" | "createdAt" | "history">) => {
    const id = "ORD-" + (1000 + orders.length + 1);
    const now = new Date().toISOString();
    const order: Order = {
      ...o,
      id,
      createdAt: now,
      history: [{ status: o.orderStatus, timestamp: now }],
    };
    setOrders((all) => [order, ...all]);
    return id;
  };

  const createRequest = (r: Omit<CustomRequest, "id" | "createdAt">) => {
    const id = "REQ-" + (customRequests.length + 1).toString().padStart(3, "0");
    setRequests((all) => [
      { ...r, id, createdAt: new Date().toISOString() },
      ...all,
    ]);
  };

  const updateOrderStatus = (id: string, status: Order["orderStatus"]) => {
    setOrders((all) =>
      all.map((o) =>
        o.id === id
          ? {
              ...o,
              orderStatus: status,
              history: [
                ...o.history,
                { status, timestamp: new Date().toISOString() },
              ],
            }
          : o
      )
    );
  };

  const updatePaymentStatus = (id: string, status: Order["paymentStatus"]) =>
    setOrders((all) =>
      all.map((o) => (o.id === id ? { ...o, paymentStatus: status } : o))
    );

  const updateShippingInfo = (
    id: string,
    info: { shippingCompany?: string; trackingNumber?: string; shippingNotes?: string; estimatedDelivery?: string; shippedAt?: string }
  ) => {
    setOrders((all) =>
      all.map((o) => (o.id === id ? { ...o, ...info } : o))
    );
  };

  const updateRequestStatus = (id: string, status: CustomRequest["status"]) =>
    setRequests((all) =>
      all.map((r) => (r.id === id ? { ...r, status } : r))
    );

  const toast = (message: string, type: Toast["type"] = "success") => {
    const id = Math.random().toString(36).slice(2, 10);
    setToasts((ts) => [...ts, { id, message, type }]);
    setTimeout(() => dismissToast(id), 3500);
  };

  const dismissToast = (id: string) =>
    setToasts((ts) => ts.filter((t) => t.id !== id));

  // Product CRUD
  const addProduct = (p: Product) => setProducts((all) => [p, ...all]);
  const updateProduct = (id: string, patch: Partial<Product>) =>
    setProducts((all) => all.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const deleteProduct = (id: string) => setProducts((all) => all.filter((p) => p.id !== id));

  // Category CRUD (also reflects in the products dropdown instantly)
  const addCategory = (c: Category) => setCategories((all) => [c, ...all]);
  const deleteCategory = (id: string) => setCategories((all) => all.filter((c) => c.id !== id));
  return (
    <AppContext.Provider
      value={
        {
        lang,
        setLang,
        t,
        dir,
        theme,
        toggleTheme,
        user,
        login,
        register,
        logout,
        updateUser,
        cart,
        addToCart,
        removeFromCart,
        updateQty,
        clearCart,
        wishlist,
        toggleWishlist,
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        categories,
        addCategory,
        deleteCategory,
        orders,
        customRequests,
        createOrder,
        createRequest,
        updateOrderStatus,
        updatePaymentStatus,
        updateRequestStatus,
        updateShippingInfo,
        toasts,
        toast,
        dismissToast,
      } satisfies AppState}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
