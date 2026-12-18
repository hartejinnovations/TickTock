import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import WatchArt from '../components/WatchArt';

export const CATEGORY_SLUGS = { mens: "Men's", womens: "Women's", smart: 'Smart Watches' } as const;

export default function Home() {
  const { products } = useStore();
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const hero = products.find((p) => p.id === 'tt-002') ?? products[0];
  const pick = (c: string) => products.find((p) => p.category === c);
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
          <div className="hero-visual float">{hero && <WatchArt p={hero} size={300} />}</div>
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
