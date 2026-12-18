export type Category = "Men's" | "Women's" | 'Smart Watches';

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Category;
  price: number;
  mrp: number;
  description: string;
  specs: Record<string, string>;
  stock: number;
  featured: boolean;
  rating: number;
  /** Visual style used to render the watch artwork */
  dial: string;
  strap: string;
  shape: 'round' | 'square';
}

export interface CartItem { productId: string; qty: number; }

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'customer' | 'admin';
}

export type OrderStatus = 'Placed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface Order {
  id: string;
  userId: string;
  items: { productId: string; name: string; price: number; qty: number }[];
  customer: { name: string; email: string; phone: string; address: string; city: string; state: string; pincode: string };
  payment: 'Cash on Delivery' | 'UPI' | 'Card';
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}
