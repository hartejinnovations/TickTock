import { Link } from 'react-router-dom';
export default function NotFound() {
  return (
    <div className="container page empty">
      <h1>Page not found</h1>
      <p>The page or watch you are looking for does not exist.</p>
      <Link to="/shop" className="btn btn-dark">Continue shopping</Link>
    </div>
  );
}
