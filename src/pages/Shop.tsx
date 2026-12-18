import { useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import { CATEGORY_SLUGS } from './Home';

const PRICE_BANDS = [
  { id: 'all', label: 'Any price', min: 0, max: Infinity },
  { id: 'u5', label: 'Under ₹5,000', min: 0, max: 4999 },
  { id: '5-15', label: '₹5,000 – ₹15,000', min: 5000, max: 15000 },
  { id: '15-30', label: '₹15,000 – ₹30,000', min: 15001, max: 30000 },
  { id: 'o30', label: 'Above ₹30,000', min: 30001, max: Infinity },
];

export default function Shop() {
  const { products } = useStore();
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const routeCategory = slug ? CATEGORY_SLUGS[slug as keyof typeof CATEGORY_SLUGS] : undefined;
  const q = params.get('q') ?? '';
  const category = routeCategory ?? params.get('category') ?? 'all';
  const brand = params.get('brand') ?? 'all';
  const price = params.get('price') ?? 'all';
  const sort = params.get('sort') ?? 'featured';
  const brands = useMemo(() => Array.from(new Set(products.map((p) => p.brand))).sort(), [products]);

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'all') next.delete(key); else next.set(key, value);
    setParams(next, { replace: true });
  };

  const list = useMemo(() => {
    const band = PRICE_BANDS.find((b) => b.id === price) ?? PRICE_BANDS[0];
    const term = q.trim().toLowerCase();
    const r = products.filter((p) =>
      (!term || p.name.toLowerCase().includes(term) || p.brand.toLowerCase().includes(term)) &&
      (category === 'all' || p.category === category) &&
      (brand === 'all' || p.brand === brand) &&
      p.price >= band.min && p.price <= band.max);
    const sorters: Record<string, (a: typeof r[0], b: typeof r[0]) => number> = {
      featured: (a, b) => Number(b.featured) - Number(a.featured),
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
      name: (a, b) => a.name.localeCompare(b.name),
    };
    return [...r].sort(sorters[sort] ?? sorters.featured);
  }, [products, q, category, brand, price, sort]);

  const title = routeCategory ? `${routeCategory} Watches`.replace('Watches Watches', 'Watches') : q ? `Results for “${q}”` : 'All Watches';

  return (
    <div className="container page">
      <div className="crumbs"><Link to="/">Home</Link> / <span>{routeCategory ?? 'Shop'}</span></div>
      <div className="section-head"><h1>{title}</h1><p className="muted">{list.length} {list.length === 1 ? 'watch' : 'watches'} found</p></div>
      <div className="shop-layout">
        <aside className="filters" aria-label="Filters">
          <label>Search by name
            <input value={q} onChange={(e) => set('q', e.target.value)} placeholder="e.g. Chronograph" />
          </label>
          {!routeCategory && (
            <label>Category
              <select value={category} onChange={(e) => set('category', e.target.value)}>
                <option value="all">All categories</option>
                {Object.values(CATEGORY_SLUGS).map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          )}
          <label>Brand
            <select value={brand} onChange={(e) => set('brand', e.target.value)}>
              <option value="all">All brands</option>
              {brands.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </label>
          <fieldset>
            <legend>Price</legend>
            {PRICE_BANDS.map((b) => (
              <label key={b.id} className="radio"><input type="radio" name="price" checked={price === b.id} onChange={() => set('price', b.id)} /> {b.label}</label>
            ))}
          </fieldset>
          <label>Sort by
            <select value={sort} onChange={(e) => set('sort', e.target.value)}>
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="name">Name A–Z</option>
            </select>
          </label>
          <button className="btn btn-outline full" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
        </aside>
        <div>
          {list.length ? (
            <div className="grid">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          ) : (
            <div className="empty"><h3>No watches match your filters</h3><p>Try a different search term or clear the filters.</p>
              <button className="btn btn-dark" onClick={() => setParams({}, { replace: true })}>Clear filters</button></div>
          )}
        </div>
      </div>
    </div>
  );
}
