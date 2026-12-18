export const formatINR = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

export const uid = (prefix = '') => prefix + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();

export async function hashPassword(pw: string): Promise<string> {
  if (globalThis.crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ticktock::' + pw));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 0;
  for (const c of 'ticktock::' + pw) h = (h * 31 + c.charCodeAt(0)) | 0;
  return 'x' + h.toString(16);
}

export const SHIPPING_FREE_ABOVE = 10000;
export const SHIPPING_FEE = 199;
export const GST_RATE = 0.18;

export function calcTotals(subtotal: number) {
  const shipping = subtotal === 0 || subtotal >= SHIPPING_FREE_ABOVE ? 0 : SHIPPING_FEE;
  const tax = Math.round(subtotal * GST_RATE);
  return { subtotal, shipping, tax, total: subtotal + shipping + tax };
}

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
export const save = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value));
