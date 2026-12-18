import { useEffect, useRef, useState, type PointerEvent as RPE } from 'react';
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
  const [angle, setAngle] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const drag = useRef<number | null>(null);
  const nav = useNavigate();
  useEffect(() => { setQty(1); setView(0); setAngle(0); }, [id]);
  const p = getProduct(id ?? '');
  if (!p) return <NotFound />;
  const off = Math.round(((p.mrp - p.price) / p.mrp) * 100);
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  const views = [
    { label: 'Main', t: 'none', bg: '' },
    { label: 'Front', t: 'scale(1.1)', bg: '' },
    { label: 'Side', t: 'rotateY(62deg)', bg: '' },
    { label: 'Dial close-up', t: 'scale(2.3) translateY(0%)', bg: '' },
    { label: 'Strap detail', t: 'scale(2) translateY(-28%)', bg: '' },
    { label: 'Lifestyle', t: 'rotate(-14deg) scale(.95)', bg: 'lifestyle' },
  ];
  const onDown = (e: RPE) => { drag.current = e.clientX; (e.target as Element).setPointerCapture?.(e.pointerId); };
  const onMove = (e: RPE) => {
    if (drag.current !== null) { setAngle((a) => a + (e.clientX - drag.current!) * 0.6); drag.current = e.clientX; return; }
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  const strap = p.specs.Strap ?? (p.category === 'Smart Watches' ? 'Silicone sport strap' : 'Leather strap');
  const caseMat = p.specs['Case Material'] ?? (p.category === 'Smart Watches' ? 'Aluminium alloy' : 'Stainless steel');

  return (
    <div className="container page">
      <div className="crumbs"><Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / <span>{p.name}</span></div>
      <div className="pdp">
        <div className="gallery">
          <div className={`gallery-main ${views[view].bg}`} onPointerDown={onDown} onPointerMove={onMove}
            onPointerUp={() => { drag.current = null; }} onPointerLeave={() => { drag.current = null; setZoom(null); }}
            title="Drag to rotate · hover to zoom" data-testid="gallery">
            <div className="stage" style={{ transform: `rotateY(${angle}deg)` }}>
              <div key={view} className="view-anim" style={{ transform: zoom && view < 3 ? `scale(1.8)` : views[view].t, transformOrigin: zoom && view < 3 ? `${zoom.x}% ${zoom.y}%` : 'center' }}>
                <WatchArt p={p} size={280} />
              </div>
            </div>
            <span className="gallery-hint">⟲ Drag to rotate · hover to zoom</span>
          </div>
          <div className="thumbs">
            {views.map((v, i) => (
              <button key={v.label} className={`${view === i ? 'on' : ''} ${v.bg}`} onClick={() => { setView(i); setAngle(0); }} aria-label={`${v.label} view`} title={v.label}>
                <div style={{ transform: v.t }}><WatchArt p={p} size={50} /></div>
              </button>
            ))}
          </div>
          <p className="muted small">Viewing: {views[view].label}. Images are TickTock studio renders of this model.</p>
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
          <div className="attrs">
            <div><span>Available colour</span><b><i className="swatch" style={{ background: p.dial }} /> Dial <i className="swatch" style={{ background: p.strap }} /> Strap</b></div>
            <div><span>Strap</span><b>{strap}</b></div>
            <div><span>Case material</span><b>{caseMat}</b></div>
          </div>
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
