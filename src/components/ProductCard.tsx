import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/utils';
import WatchArt from './WatchArt';

export default function ProductCard({ p }: { p: Product }) {
  const { addToCart, toggleWishlist, inWishlist } = useStore();
  const off = Math.round(((p.mrp - p.price) / p.mrp) * 100);
  const wished = inWishlist(p.id);
  return (
    <article className="card" data-testid="product-card"
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5; const y = (e.clientY - r.top) / r.height - 0.5; e.currentTarget.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`); e.currentTarget.style.setProperty('--ry', `${(x * 8).toFixed(2)}deg`); }}
      onMouseLeave={(e) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); }}>
      <div className="card-media">
        {off > 0 && <span className="tag">-{off}%</span>}
        <button className={`wish ${wished ? 'on' : ''}`} onClick={() => toggleWishlist(p.id)} aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}>
          {wished ? '♥' : '♡'}
        </button>
        <Link to={`/product/${p.id}`} aria-label={p.name}><WatchArt p={p} size={150} /></Link>
      </div>
      <div className="card-body">
        <span className="brand">{p.brand} · {p.category}</span>
        <Link to={`/product/${p.id}`} className="card-title">{p.name}</Link>
        <div className="rating">★ {p.rating.toFixed(1)}</div>
        <div className="price-row">
          <span className="price">{formatINR(p.price)}</span>
          {p.mrp > p.price && <s>{formatINR(p.mrp)}</s>}
        </div>
        <button className="btn btn-dark full" disabled={p.stock <= 0} onClick={() => addToCart(p.id)}>
          {p.stock <= 0 ? 'Out of stock' : 'Add to Cart'}
        </button>
      </div>
    </article>
  );
}
