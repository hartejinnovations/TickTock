import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, NavLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { IconBag, IconHeart, IconMenu, IconSearch, IconUser } from './Icons';

export function Header() {
  const { cartCount, wishlist, user, logout } = useStore();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const nav = useNavigate();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    nav(`/shop?q=${encodeURIComponent(q.trim())}`);
    setOpen(false);
  };
  const close = () => setOpen(false);
  return (
    <header className="header">
      <div className="announce">Complimentary shipping on orders above ₹10,000 · 2-year warranty on premium watches</div>
      <div className="container nav">
        <button className="icon-btn burger" aria-label="Toggle menu" onClick={() => setOpen(!open)}><IconMenu /></button>
        <Link to="/" className="logo" onClick={close}>Tick<span>Tock</span></Link>
        <nav className={`links ${open ? 'open' : ''}`}>
          <NavLink to="/" end onClick={close}>Home</NavLink>
          <NavLink to="/shop" end onClick={close}>Shop All</NavLink>
          <NavLink to="/category/mens" onClick={close}>Men</NavLink>
          <NavLink to="/category/womens" onClick={close}>Women</NavLink>
          <NavLink to="/category/smart" onClick={close}>Smart Watches</NavLink>
          {user?.role === 'admin' && <NavLink to="/admin" onClick={close}>Admin</NavLink>}
          <form className="search mobile-only" onSubmit={submit}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search watches…" aria-label="Search watches" />
          </form>
        </nav>
        <form className="search desktop-only" onSubmit={submit} role="search">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search watches by name…" aria-label="Search watches" />
          <button aria-label="Search"><IconSearch /></button>
        </form>
        <div className="actions">
          {user ? (
            <div className="account">
              <Link to="/orders" className="icon-btn" title="My orders"><IconUser /> <span className="desktop-only">{user.name.split(' ')[0]}</span></Link>
              <button className="link-btn" onClick={() => { logout(); nav('/'); }}>Logout</button>
            </div>
          ) : (
            <Link to="/login" className="icon-btn" aria-label="Login"><IconUser /> <span className="desktop-only">Login</span></Link>
          )}
          <Link to="/wishlist" className="icon-btn" aria-label="Wishlist"><IconHeart /><b className="badge">{wishlist.length}</b></Link>
          <Link to="/cart" className="icon-btn" aria-label="Cart"><IconBag /><b className="badge" data-testid="cart-count">{cartCount}</b></Link>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="logo">Tick<span>Tock</span></div>
          <p>Timeless watches, curated for India. Authentic products, secure checkout and easy returns.</p>
        </div>
        <div>
          <h4>Shop</h4>
          <Link to="/category/mens">Men's Watches</Link>
          <Link to="/category/womens">Women's Watches</Link>
          <Link to="/category/smart">Smart Watches</Link>
        </div>
        <div>
          <h4>Account</h4>
          <Link to="/login">Login / Register</Link>
          <Link to="/orders">Order History</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/cart">Shopping Cart</Link>
        </div>
        <div>
          <h4>Promise</h4>
          <span>✓ 100% authentic</span>
          <span>✓ 7-day easy returns</span>
          <span>✓ Secure payments</span>
        </div>
      </div>
      <div className="copyright">© {new Date().getFullYear()} TickTock. All rights reserved.</div>
    </footer>
  );
}

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => <div key={t.id} className="toast">{t.text}</div>)}
    </div>
  );
}

export function RequireAuth({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user } = useStore();
  const loc = useLocation();
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname)}`} replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />;
  return <>{children}</>;
}
