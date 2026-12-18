import { useState, type FormEvent } from 'react';
import { useStore } from '../context/StoreContext';
import { formatINR, uid } from '../lib/utils';
import type { Category, OrderStatus, Product } from '../types';
import WatchArt from '../components/WatchArt';

const EMPTY: Product = { id: '', name: '', brand: '', category: "Men's", price: 0, mrp: 0, description: '', specs: {}, stock: 0, featured: false, rating: 4.5, dial: '#111111', strap: '#3b2a1e', shape: 'round' };
const STATUSES: OrderStatus[] = ['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function Admin() {
  const { products, orders, users, saveProduct, deleteProduct, updateOrderStatus } = useStore();
  const [tab, setTab] = useState<'products' | 'orders'>('products');
  const [edit, setEdit] = useState<Product | null>(null);
  const revenue = orders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.total, 0);

  return (
    <div className="container page">
      <h1>Admin Dashboard</h1>
      <div className="stats">
        <div><span>Products</span><b>{products.length}</b></div>
        <div><span>Orders</span><b>{orders.length}</b></div>
        <div><span>Customers</span><b>{users.filter((u) => u.role === 'customer').length}</b></div>
        <div><span>Revenue</span><b>{formatINR(revenue)}</b></div>
      </div>
      <div className="tabs">
        <button className={tab === 'products' ? 'on' : ''} onClick={() => setTab('products')}>Manage Products</button>
        <button className={tab === 'orders' ? 'on' : ''} onClick={() => setTab('orders')}>Manage Orders</button>
      </div>

      {tab === 'products' && (
        <>
          <button className="btn btn-gold" onClick={() => setEdit({ ...EMPTY })}>+ Add Product</button>
          {edit && <ProductForm key={edit.id || 'new'} initial={edit} onCancel={() => setEdit(null)} onSave={(p) => { saveProduct(p); setEdit(null); }} />}
          <div className="table-wrap">
            <table className="admin-table">
              <thead><tr><th></th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td><WatchArt p={p} size={30} /></td>
                    <td><b>{p.name}</b><br /><span className="muted small">{p.brand}</span></td>
                    <td>{p.category}</td>
                    <td>{formatINR(p.price)}</td>
                    <td className={p.stock <= 5 ? 'low' : ''}>{p.stock}</td>
                    <td className="nowrap">
                      <button className="link-btn" onClick={() => setEdit(p)}>Edit</button>{' '}
                      <button className="link-btn danger" onClick={() => { if (window.confirm(`Delete ${p.name}?`)) deleteProduct(p.id); }}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'orders' && (
        <div className="table-wrap">
          {orders.length === 0 ? <p className="muted">No orders yet.</p> : (
            <table className="admin-table">
              <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Date</th><th>Status</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td><b>#{o.id}</b><br /><span className="muted small">{o.payment}</span></td>
                    <td>{o.customer.name}<br /><span className="muted small">{o.customer.phone}</span></td>
                    <td>{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</td>
                    <td>{formatINR(o.total)}</td>
                    <td>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                    <td>
                      <select value={o.status} onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus)} aria-label="Order status">
                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

function ProductForm({ initial, onSave, onCancel }: { initial: Product; onSave: (p: Product) => void; onCancel: () => void }) {
  const [p, setP] = useState<Product>(initial);
  const [specText, setSpecText] = useState(Object.entries(initial.specs).map(([k, v]) => `${k}: ${v}`).join('\n'));
  const [err, setErr] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (p.name.trim().length < 2 || p.brand.trim().length < 2) return setErr('Name and brand are required');
    if (!(p.price > 0) || !(p.mrp >= p.price)) return setErr('Price must be positive and MRP must be at least the price');
    if (!(p.stock >= 0)) return setErr('Stock cannot be negative');
    if (p.description.trim().length < 10) return setErr('Add a description (at least 10 characters)');
    const specs = Object.fromEntries(specText.split('\n').map((l) => l.split(':')).filter((a) => a.length >= 2 && a[0].trim()).map(([k, ...v]) => [k.trim(), v.join(':').trim()]));
    onSave({ ...p, id: p.id || uid('tt-'), name: p.name.trim(), brand: p.brand.trim(), specs });
  };
  const num = (k: 'price' | 'mrp' | 'stock') => (e: React.ChangeEvent<HTMLInputElement>) => setP({ ...p, [k]: Number(e.target.value) });
  return (
    <form className="admin-form" onSubmit={submit} noValidate>
      <h3>{initial.id ? 'Edit product' : 'Add new product'}</h3>
      {err && <div className="alert">{err}</div>}
      <div className="form-grid">
        <label>Name<input value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></label>
        <label>Brand<input value={p.brand} onChange={(e) => setP({ ...p, brand: e.target.value })} /></label>
        <label>Category<select value={p.category} onChange={(e) => setP({ ...p, category: e.target.value as Category })}>
          <option>Men's</option><option>Women's</option><option>Smart Watches</option></select></label>
        <label>Shape<select value={p.shape} onChange={(e) => setP({ ...p, shape: e.target.value as Product['shape'] })}><option value="round">Round</option><option value="square">Square</option></select></label>
        <label>Price (₹)<input type="number" min="1" value={p.price || ''} onChange={num('price')} /></label>
        <label>MRP (₹)<input type="number" min="1" value={p.mrp || ''} onChange={num('mrp')} /></label>
        <label>Stock<input type="number" min="0" value={p.stock} onChange={num('stock')} /></label>
        <label className="radio"><input type="checkbox" checked={p.featured} onChange={(e) => setP({ ...p, featured: e.target.checked })} /> Featured on homepage</label>
        <label>Dial colour<input type="color" value={p.dial} onChange={(e) => setP({ ...p, dial: e.target.value })} /></label>
        <label>Strap colour<input type="color" value={p.strap} onChange={(e) => setP({ ...p, strap: e.target.value })} /></label>
      </div>
      <label>Description<textarea rows={3} value={p.description} onChange={(e) => setP({ ...p, description: e.target.value })} /></label>
      <label>Specifications (one per line, "Key: Value")<textarea rows={4} value={specText} onChange={(e) => setSpecText(e.target.value)} /></label>
      <div className="row-center"><button className="btn btn-dark">Save product</button><button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button></div>
    </form>
  );
}
