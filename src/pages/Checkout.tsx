import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { calcTotals, formatINR } from '../lib/utils';
import type { Order } from '../types';
import { Summary } from './Cart';

const STATES = ['Andhra Pradesh', 'Bihar', 'Delhi', 'Gujarat', 'Karnataka', 'Kerala', 'Maharashtra', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal', 'Other'];

export default function Checkout() {
  const { user, cart, getProduct, cartSubtotal, placeOrder } = useStore();
  const nav = useNavigate();
  const [f, setF] = useState({ name: user?.name ?? '', email: user?.email ?? '', phone: '', address: '', city: '', state: '', pincode: '' });
  const [payment, setPayment] = useState<Order['payment']>('Cash on Delivery');
  const [errors, setErrors] = useState<Record<string, string>>({});
  if (!cart.length) return <Navigate to="/cart" replace />;

  const validate = () => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 2) e.name = 'Enter your full name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = 'Enter a valid email';
    if (!/^[6-9]\d{9}$/.test(f.phone.trim())) e.phone = 'Enter a valid 10-digit mobile number';
    if (f.address.trim().length < 10) e.address = 'Enter your full delivery address';
    if (f.city.trim().length < 2) e.city = 'Enter your city';
    if (!f.state) e.state = 'Select your state';
    if (!/^[1-9]\d{5}$/.test(f.pincode.trim())) e.pincode = 'Enter a valid 6-digit PIN code';
    return e;
  };

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    const res = placeOrder({ customer: { ...f, name: f.name.trim(), email: f.email.trim() }, payment });
    if (typeof res === 'string') setErrors({ form: res });
    else nav(`/order/${res.id}`, { replace: true });
  };

  const field = (k: keyof typeof f, label: string, props: Record<string, string> = {}) => (
    <label>{label}
      <input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} aria-invalid={!!errors[k]} {...props} />
      {errors[k] && <span className="error">{errors[k]}</span>}
    </label>
  );

  return (
    <div className="container page">
      <div className="crumbs"><Link to="/cart">Cart</Link> / <span>Checkout</span></div>
      <h1>Checkout</h1>
      <form className="cart-layout" onSubmit={submit} noValidate>
        <div className="checkout-form">
          {errors.form && <div className="alert">{errors.form}</div>}
          <h3>Customer details</h3>
          <div className="form-grid">
            {field('name', 'Full name', { autoComplete: 'name' })}
            {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
            {field('phone', 'Mobile number', { inputMode: 'numeric', maxLength: '10', autoComplete: 'tel' })}
            {field('pincode', 'PIN code', { inputMode: 'numeric', maxLength: '6', autoComplete: 'postal-code' })}
          </div>
          {field('address', 'Address (house no., street, area)', { autoComplete: 'street-address' })}
          <div className="form-grid">
            {field('city', 'City', { autoComplete: 'address-level2' })}
            <label>State
              <select value={f.state} onChange={(e) => setF({ ...f, state: e.target.value })} aria-invalid={!!errors.state}>
                <option value="">Select state</option>
                {STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
              {errors.state && <span className="error">{errors.state}</span>}
            </label>
          </div>
          <h3>Payment method</h3>
          <div className="pay-options">
            {(['Cash on Delivery', 'UPI', 'Card'] as const).map((m) => (
              <label key={m} className={`pay ${payment === m ? 'on' : ''}`}><input type="radio" name="pay" checked={payment === m} onChange={() => setPayment(m)} /> {m}</label>
            ))}
          </div>
          {payment !== 'Cash on Delivery' && <p className="muted small">Demo store: online payment is simulated and no money is charged.</p>}
        </div>
        <Summary t={calcTotals(cartSubtotal)}>
          <div className="mini-items">
            {cart.map((i) => { const p = getProduct(i.productId)!; return <div key={i.productId} className="row-between small"><span>{p.name} × {i.qty}</span><span>{formatINR(p.price * i.qty)}</span></div>; })}
          </div>
          <button className="btn btn-gold full" type="submit">Place Order</button>
        </Summary>
      </form>
    </div>
  );
}
