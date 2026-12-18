import { Link, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/utils';
import type { Order } from '../types';
import NotFound from './NotFound';

export function OrderDetails({ o }: { o: Order }) {
  return (
    <div className="order-box">
      <div className="row-between"><b>Order #{o.id}</b><span className={`status s-${o.status.toLowerCase()}`}>{o.status}</span></div>
      <p className="muted small">{new Date(o.createdAt).toLocaleString('en-IN')} · {o.payment}</p>
      <table className="specs"><tbody>
        {o.items.map((i) => <tr key={i.productId}><th>{i.name} × {i.qty}</th><td>{formatINR(i.price * i.qty)}</td></tr>)}
        <tr><th>Shipping</th><td>{o.shipping ? formatINR(o.shipping) : 'Free'}</td></tr>
        <tr><th>GST (18%)</th><td>{formatINR(o.tax)}</td></tr>
        <tr><th><b>Total</b></th><td><b>{formatINR(o.total)}</b></td></tr>
      </tbody></table>
      <p className="small">Deliver to: {o.customer.name}, {o.customer.address}, {o.customer.city}, {o.customer.state} – {o.customer.pincode} · {o.customer.phone}</p>
    </div>
  );
}

export function OrderConfirmation() {
  const { id } = useParams();
  const { orders, user } = useStore();
  const o = orders.find((x) => x.id === id && (x.userId === user?.id || user?.role === 'admin'));
  if (!o) return <NotFound />;
  return (
    <div className="container page narrow">
      <div className="confirm-head">
        <div className="check">✓</div>
        <h1>Thank you for your order!</h1>
        <p className="muted">Your order <b>#{o.id}</b> has been placed successfully. You can track its status anytime in your order history.</p>
      </div>
      <OrderDetails o={o} />
      <div className="row-center">
        <Link to="/orders" className="btn btn-dark">View order history</Link>
        <Link to="/shop" className="btn btn-outline">Continue shopping</Link>
      </div>
    </div>
  );
}

export default function Orders() {
  const { orders, user } = useStore();
  const mine = orders.filter((o) => o.userId === user?.id);
  return (
    <div className="container page narrow">
      <h1>My Orders</h1>
      <p className="muted">Signed in as {user?.name} ({user?.email})</p>
      {mine.length ? mine.map((o) => <OrderDetails key={o.id} o={o} />) : (
        <div className="empty"><h3>No orders yet</h3><p>Your placed orders will appear here.</p><Link to="/shop" className="btn btn-dark">Start shopping</Link></div>
      )}
    </div>
  );
}
