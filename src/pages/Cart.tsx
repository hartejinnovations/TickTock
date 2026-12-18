import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { calcTotals, formatINR, SHIPPING_FREE_ABOVE } from '../lib/utils';
import WatchArt from '../components/WatchArt';

export default function Cart() {
  const { cart, getProduct, updateQty, removeFromCart, cartSubtotal, clearCart, user } = useStore();
  const nav = useNavigate();
  const t = calcTotals(cartSubtotal);
  if (!cart.length)
    return (
      <div className="container page empty">
        <h1>Your cart is empty</h1>
        <p>Browse our collection and add your favourite watches.</p>
        <Link to="/shop" className="btn btn-dark">Shop watches</Link>
      </div>
    );
  return (
    <div className="container page">
      <h1>Shopping Cart</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {cart.map((i) => {
            const p = getProduct(i.productId)!;
            return (
              <div className="cart-item" key={i.productId} data-testid="cart-item">
                <Link to={`/product/${p.id}`} className="thumb"><WatchArt p={p} size={60} /></Link>
                <div className="ci-info">
                  <Link to={`/product/${p.id}`} className="card-title">{p.name}</Link>
                  <span className="muted small">{p.brand} · {formatINR(p.price)} each</span>
                  <button className="link-btn danger" onClick={() => removeFromCart(p.id)}>Remove</button>
                </div>
                <div className="qty">
                  <button onClick={() => updateQty(p.id, i.qty - 1)} aria-label="Decrease quantity">−</button>
                  <span data-testid="qty">{i.qty}</span>
                  <button onClick={() => updateQty(p.id, i.qty + 1)} aria-label="Increase quantity">+</button>
                </div>
                <b className="line-total">{formatINR(p.price * i.qty)}</b>
              </div>
            );
          })}
          <div className="row-between">
            <Link to="/shop" className="link-gold">← Continue shopping</Link>
            <button className="link-btn danger" onClick={clearCart}>Clear cart</button>
          </div>
        </div>
        <Summary t={t}>
          {cartSubtotal < SHIPPING_FREE_ABOVE && <p className="muted small">Add {formatINR(SHIPPING_FREE_ABOVE - cartSubtotal)} more for free shipping.</p>}
          <button className="btn btn-gold full" onClick={() => nav(user ? '/checkout' : '/login?next=/checkout')}>Proceed to Checkout</button>
        </Summary>
      </div>
    </div>
  );
}

export function Summary({ t, children }: { t: ReturnType<typeof calcTotals>; children?: React.ReactNode }) {
  return (
    <aside className="summary">
      <h3>Order Summary</h3>
      <div className="row-between"><span>Subtotal</span><span data-testid="subtotal">{formatINR(t.subtotal)}</span></div>
      <div className="row-between"><span>Shipping</span><span>{t.shipping ? formatINR(t.shipping) : 'Free'}</span></div>
      <div className="row-between"><span>GST (18%)</span><span>{formatINR(t.tax)}</span></div>
      <div className="row-between total"><span>Total</span><span data-testid="total">{formatINR(t.total)}</span></div>
      {children}
    </aside>
  );
}
