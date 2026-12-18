import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CartItem, Order, OrderStatus, Product, User } from '../types';
import { SEED_PRODUCTS } from '../data/products';
import { calcTotals, hashPassword, load, save, uid } from '../lib/utils';

/**
 * Data service for TickTock. All data is persisted in the browser (localStorage) so the
 * deployed site works end-to-end without exposing database secrets.
 */
const K = { products: 'tt_products', users: 'tt_users', session: 'tt_session', cart: 'tt_cart', wish: 'tt_wishlist', orders: 'tt_orders' };

export const ADMIN_EMAIL = 'admin@ticktock.com';
export const ADMIN_PASSWORD = 'Admin@123';

interface Toast { id: number; text: string }

interface Store {
  products: Product[];
  users: User[];
  user: User | null;
  cart: CartItem[];
  wishlist: string[];
  orders: Order[];
  toasts: Toast[];
  notify: (text: string) => void;
  getProduct: (id: string) => Product | undefined;
  addToCart: (id: string, qty?: number) => boolean;
  updateQty: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  toggleWishlist: (id: string) => void;
  inWishlist: (id: string) => boolean;
  register: (name: string, email: string, password: string) => Promise<string | null>;
  login: (email: string, password: string) => Promise<string | null>;
  logout: () => void;
  placeOrder: (data: Pick<Order, 'customer' | 'payment'>) => Order | string;
  saveProduct: (p: Product) => void;
  deleteProduct: (id: string) => void;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(() => load(K.products, SEED_PRODUCTS));
  const [users, setUsers] = useState<User[]>(() => load(K.users, [] as User[]));
  const [sessionId, setSessionId] = useState<string | null>(() => load(K.session, null as string | null));
  const [cart, setCart] = useState<CartItem[]>(() => load(K.cart, [] as CartItem[]));
  const [wishlist, setWishlist] = useState<string[]>(() => load(K.wish, [] as string[]));
  const [orders, setOrders] = useState<Order[]>(() => load(K.orders, [] as Order[]));
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => { save(K.products, products); }, [products]);
  useEffect(() => { save(K.users, users); }, [users]);
  useEffect(() => { save(K.session, sessionId); }, [sessionId]);
  useEffect(() => { save(K.cart, cart); }, [cart]);
  useEffect(() => { save(K.wish, wishlist); }, [wishlist]);
  useEffect(() => { save(K.orders, orders); }, [orders]);

  // Seed the default administrator account once.
  useEffect(() => {
    if (users.some((u) => u.role === 'admin')) return;
    hashPassword(ADMIN_PASSWORD).then((passwordHash) =>
      setUsers((prev) => (prev.some((u) => u.role === 'admin') ? prev : [...prev, { id: 'admin', name: 'Store Admin', email: ADMIN_EMAIL, passwordHash, role: 'admin' }]))
    );
  }, [users]);

  const notify = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  const user = users.find((u) => u.id === sessionId) ?? null;
  const getProduct = useCallback((id: string) => products.find((p) => p.id === id), [products]);

  const addToCart = (id: string, qty = 1) => {
    const p = getProduct(id);
    if (!p || p.stock <= 0) { notify('Sorry, this watch is out of stock'); return false; }
    const existing = cart.find((c) => c.productId === id)?.qty ?? 0;
    const next = Math.min(existing + qty, p.stock);
    if (next === existing) { notify(`Only ${p.stock} in stock`); return false; }
    setCart((c) => (existing ? c.map((i) => (i.productId === id ? { ...i, qty: next } : i)) : [...c, { productId: id, qty: next }]));
    notify(`${p.name} added to cart`);
    return true;
  };
  const updateQty = (id: string, qty: number) => {
    const p = getProduct(id);
    if (!p) return;
    if (qty < 1) return removeFromCart(id);
    if (qty > p.stock) notify(`Only ${p.stock} in stock`);
    setCart((c) => c.map((i) => (i.productId === id ? { ...i, qty: Math.min(qty, p.stock) } : i)));
  };
  const removeFromCart = (id: string) => setCart((c) => c.filter((i) => i.productId !== id));
  const clearCart = () => setCart([]);

  const validCart = cart.filter((i) => getProduct(i.productId));
  const cartCount = validCart.reduce((s, i) => s + i.qty, 0);
  const cartSubtotal = validCart.reduce((s, i) => s + (getProduct(i.productId)!.price * i.qty), 0);

  const toggleWishlist = (id: string) => {
    const has = wishlist.includes(id);
    setWishlist((w) => (has ? w.filter((x) => x !== id) : [...w, id]));
    notify(has ? 'Removed from wishlist' : 'Saved to wishlist');
  };
  const inWishlist = (id: string) => wishlist.includes(id);

  const register = async (name: string, email: string, password: string) => {
    const e = email.trim().toLowerCase();
    if (users.some((u) => u.email === e)) return 'An account with this email already exists';
    const u: User = { id: uid('U'), name: name.trim(), email: e, passwordHash: await hashPassword(password), role: 'customer' };
    setUsers((prev) => [...prev, u]);
    setSessionId(u.id);
    notify(`Welcome to TickTock, ${u.name.split(' ')[0]}!`);
    return null;
  };
  const login = async (email: string, password: string) => {
    const e = email.trim().toLowerCase();
    const u = users.find((x) => x.email === e);
    if (!u || u.passwordHash !== (await hashPassword(password))) return 'Invalid email or password';
    setSessionId(u.id);
    notify(`Welcome back, ${u.name.split(' ')[0]}`);
    return null;
  };
  const logout = () => { setSessionId(null); notify('You have been logged out'); };

  const placeOrder: Store['placeOrder'] = ({ customer, payment }) => {
    if (!user) return 'Please log in to place an order';
    if (!validCart.length) return 'Your cart is empty';
    for (const i of validCart) {
      const p = getProduct(i.productId)!;
      if (i.qty > p.stock) return `Only ${p.stock} of ${p.name} left in stock`;
    }
    const items = validCart.map((i) => { const p = getProduct(i.productId)!; return { productId: p.id, name: p.name, price: p.price, qty: i.qty }; });
    const order: Order = { id: uid('TT'), userId: user.id, items, customer, payment, ...calcTotals(cartSubtotal), status: 'Placed', createdAt: new Date().toISOString() };
    setOrders((o) => [order, ...o]);
    setProducts((ps) => ps.map((p) => { const it = items.find((x) => x.productId === p.id); return it ? { ...p, stock: p.stock - it.qty } : p; }));
    setCart([]);
    return order;
  };

  const saveProduct = (p: Product) => {
    setProducts((ps) => (ps.some((x) => x.id === p.id) ? ps.map((x) => (x.id === p.id ? p : x)) : [p, ...ps]));
    notify('Product saved');
  };
  const deleteProduct = (id: string) => {
    setProducts((ps) => ps.filter((p) => p.id !== id));
    setCart((c) => c.filter((i) => i.productId !== id));
    setWishlist((w) => w.filter((x) => x !== id));
    notify('Product deleted');
  };
  const updateOrderStatus = (id: string, status: OrderStatus) => {
    setOrders((os) => os.map((o) => (o.id === id ? { ...o, status } : o)));
    notify(`Order ${id} marked ${status}`);
  };

  const value: Store = {
    products, users, user, cart: validCart, wishlist: wishlist.filter((id) => getProduct(id)), orders, toasts, notify, getProduct,
    addToCart, updateQty, removeFromCart, clearCart, cartCount, cartSubtotal, toggleWishlist, inWishlist,
    register, login, logout, placeOrder, saveProduct, deleteProduct, updateOrderStatus,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}

export const useMemoSorted = useMemo;
