import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

export default function Wishlist() {
  const { wishlist, getProduct } = useStore();
  const items = wishlist.map((id) => getProduct(id)!).filter(Boolean);
  return (
    <div className="container page">
      <h1>My Wishlist</h1>
      {items.length ? (
        <div className="grid">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      ) : (
        <div className="empty"><h3>Your wishlist is empty</h3><p>Tap the ♡ on any watch to save it here.</p><Link to="/shop" className="btn btn-dark">Discover watches</Link></div>
      )}
    </div>
  );
}
