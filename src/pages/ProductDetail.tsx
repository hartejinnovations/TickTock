import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/utils';
import WatchArt from '../components/WatchArt';
import ProductCard from '../components/ProductCard';
import NotFound from './NotFound';

export default function ProductDetail() {
  const { id } = useParams();
  const { getProduct, products, cart, addToCart, toggleWishlist, inWishlist } = useStore();
  const [qty, setQty] = useState(1);
  const [view, setView] = useState(0);
  const nav = useNavigate();
  useEffect(() => { setQty(1); setView(0); }, [id]);
  const p = getProduct(id ?? '');
  if (!p) return <NotFound />;
  const off = Math.round(((p.mrp - p.price) / p.mrp) * 100);
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  const views = [{ s: 1, r: 0 }, { s: 1.25, r: -12 }, { s: 0.9, r: 10 }];

  return (
    <div className="container page">
      <div className="crumbs"><Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / <span>{p.name}</span></div>
      <div className="pdp">
        <div className="gallery">
          <div className="gallery-main">
            <div style={{ transform: `scale(${views[view].s}) rotate(${views[view].r}deg)`, transition: 'transform .5s ease' }}><WatchArt p={p} size={280} /></div>
          </div>
          <div className="thumbs">
            {views.map((v, i) => (
              <button key={i} className={view === i ? 'on' : ''} onClick={() => setView(i)} aria-label={`View image ${i + 1}`}>
                <div style={{ transform: `scale(${v.s}) rotate(${v.r}deg)` }}><WatchArt p={p} size={50} /></div>
              </button>
            ))}
          </div>
        </div>
        <div className="pdp-info">
          <span className="eyebrow">{p.brand} · {p.category}</span>
          <h1>{p.name}</h1>
          <div className="rating">★ {p.rating.toFixed(1)} rating</div>
          <div className="price-row big">
            <span className="price">{formatINR(p.price)}</span>
            {p.mrp > p.price && <><s>{formatINR(p.mrp)}</s><span className="save">Save {off}%</span></>}
          </div>
          <p className="muted small">Inclusive of all taxes calculated at checkout.</p>
          <p className="desc">{p.description}</p>
          <p className={p.stock > 0 ? 'stock in' : 'stock out'}>{p.stock > 0 ? (p.stock <= 5 ? `Only ${p.stock} left in stock` : 'In stock') : 'Out of stock'}</p>
          <div className="buy-row">
            <div className="qty" aria-label="Quantity">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => Math.min(p.stock, q + 1))} aria-label="Increase quantity">+</button>
            </div>
            <button className="btn btn-dark" disabled={p.stock <= 0} onClick={() => addToCart(p.id, qty)}>Add to Cart</button>
            <button className="btn btn-gold" disabled={p.stock <= 0} onClick={() => { const inCart = cart.some((c) => c.productId === p.id); if (addToCart(p.id, qty) || inCart) nav('/cart'); }}>Buy Now</button>
            <button className="btn btn-outline" onClick={() => toggleWishlist(p.id)}>{inWishlist(p.id) ? '♥ Wishlisted' : '♡ Wishlist'}</button>
          </div>
          <h3>Specifications</h3>
          <table className="specs"><tbody>
            <tr><th>Brand</th><td>{p.brand}</td></tr>
            <tr><th>Category</th><td>{p.category}</td></tr>
            {Object.entries(p.specs).map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}
          </tbody></table>
        </div>
      </div>
      {related.length > 0 && (
        <section className="section">
          <div className="section-head"><h2>You may also like</h2></div>
          <div className="grid">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}
    </div>
  );
}
