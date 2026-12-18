import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { formatINR } from '../lib/utils';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import WatchArt from '../components/WatchArt';

export const CATEGORY_SLUGS = { mens: "Men's", womens: "Women's", smart: 'Smart Watches' } as const;

export default function Home() {
  const { products } = useStore();
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const hero = products.find((p) => p.id === 'tt-002') ?? products[0];
  const pick = (c: string) => products.find((p) => p.category === c);
  const bestSellers = [...products].sort((a, b) => b.rating - a.rating).slice(0, 4);
  const newArrivals = [...products].reverse().slice(0, 4);
  const offers = [...products].sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp).slice(0, 3);
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-text fade-up">
            <span className="eyebrow">The 2026 Collection</span>
            <h1>Time, crafted<br />to perfection.</h1>
            <p>Discover precision-engineered watches for every moment, from classic automatics to intelligent smartwatches.</p>
            <div className="hero-stats"><div><b>12+</b><span>Curated styles</span></div><div><b>2 yrs</b><span>Warranty</span></div><div><b>4.7★</b><span>Avg. rating</span></div></div>
            <div className="hero-cta">
              <Link to="/shop" className="btn btn-gold">Shop the Collection</Link>
              <Link to="/category/smart" className="btn btn-outline-light">Explore Smart Watches</Link>
            </div>
          </div>
          <div className="hero-visual"><div className="hero-glow" /><div className="spin3d">{hero && <WatchArt p={hero} size={300} />}</div><div className="hero-shadow" /></div>
        </div>
      </section>

      <section className="container section">
        <div className="section-head"><span className="eyebrow">Browse</span><h2>Shop by Category</h2></div>
        <div className="cat-grid">
          {(Object.entries(CATEGORY_SLUGS) as [string, string][]).map(([slug, name]) => {
            const p = pick(name);
            return (
              <Link key={slug} to={`/category/${slug}`} className="cat-card">
                {p && <WatchArt p={p} size={110} />}
                <h3>{name}</h3>
                <span>{products.filter((x) => x.category === name).length} styles →</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container section">
        <div className="section-head row"><div><span className="eyebrow">Curated</span><h2>Featured Watches</h2></div><Link to="/shop" className="link-gold">View all →</Link></div>
        <div className="grid">{featured.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>

      <ProductRow eyebrow="Most loved" title="Best Sellers" items={bestSellers} />
      <ProductRow eyebrow="Just in" title="New Arrivals" items={newArrivals} />

      <section className="container section">
        <div className="section-head"><span className="eyebrow">Limited time</span><h2>Exclusive Offers</h2></div>
        <div className="offer-grid">
          {offers.map((p) => (
            <Link key={p.id} to={`/product/${p.id}`} className="offer-card">
              <div className="offer-art"><WatchArt p={p} size={110} /></div>
              <div>
                <span className="offer-badge">Save {Math.round(((p.mrp - p.price) / p.mrp) * 100)}%</span>
                <h3>{p.name}</h3>
                <p><b>{formatINR(p.price)}</b> <s>{formatINR(p.mrp)}</s></p>
                <span className="link-gold">Shop now →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="story">
        <div className="container story-grid">
          <div className="story-visual">{featured[1] && <WatchArt p={featured[1]} size={220} />}</div>
          <div>
            <span className="eyebrow">The TickTock Standard</span>
            <h2>Precision you can feel. Design you will keep.</h2>
            <p>Every TickTock watch is selected for its movement, materials and finish. Sapphire crystals, surgical-grade steel and movements tested for accuracy, delivered with a manufacturer warranty and secure packaging.</p>
            <Link to="/shop" className="btn btn-outline-light">Discover the collection</Link>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-head center"><span className="eyebrow">Testimonials</span><h2>What our customers say</h2></div>
        <div className="reviews">
          {REVIEWS.map((r) => (
            <figure key={r.name} className="review">
              <div className="stars">★★★★★</div>
              <blockquote>“{r.text}”</blockquote>
              <figcaption><b>{r.name}</b><span>{r.city} · {r.product}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>

      <Newsletter />

      <section className="promise">
        <div className="container promise-grid">
          <div><b>Authentic</b><span>Every watch is 100% genuine</span></div>
          <div><b>Free Shipping</b><span>On orders above ₹10,000</span></div>
          <div><b>Warranty</b><span>Up to 2 years manufacturer warranty</span></div>
          <div><b>Easy Returns</b><span>7-day hassle-free returns</span></div>
        </div>
      </section>
    </>
  );
}

const REVIEWS = [
  { name: 'Arjun M.', city: 'Bengaluru', product: 'Regent Automatic', text: 'The finish is flawless and the automatic movement keeps perfect time. Packaging felt truly premium.' },
  { name: 'Priya S.', city: 'Hyderabad', product: 'Rosé Elegance', text: 'Even more beautiful in person. Delivery was quick and the checkout was effortless.' },
  { name: 'Rahul K.', city: 'Mumbai', product: 'Pulse X2 Smartwatch', text: 'Great battery life and the AMOLED display is stunning. Excellent value for the features.' },
];

function ProductRow({ eyebrow, title, items }: { eyebrow: string; title: string; items: ReturnType<typeof useStore>['products'] }) {
  return (
    <section className="container section">
      <div className="section-head row"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div><Link to="/shop" className="link-gold">View all →</Link></div>
      <div className="grid">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </section>
  );
}

function Newsletter() {
  const { notify } = useStore();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setError('Please enter a valid email address');
    const list: string[] = JSON.parse(localStorage.getItem('tt_newsletter') || '[]');
    if (!list.includes(email.trim().toLowerCase())) localStorage.setItem('tt_newsletter', JSON.stringify([...list, email.trim().toLowerCase()]));
    setError(''); setDone(true); notify('Subscribed to the TickTock newsletter');
  };
  return (
    <section className="newsletter">
      <div className="container newsletter-inner">
        <span className="eyebrow">The Inner Circle</span>
        <h2>Be first to know about new collections</h2>
        <p>Private offers, early access and stories from the world of watchmaking.</p>
        {done ? <p className="nl-done">✓ Thank you for subscribing.</p> : (
          <form onSubmit={submit} noValidate className="nl-form">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" aria-label="Email address" />
            <button className="btn btn-gold">Subscribe</button>
          </form>
        )}
        {error && <span className="error">{error}</span>}
      </div>
    </section>
  );
}
