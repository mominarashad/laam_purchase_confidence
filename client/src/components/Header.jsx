import { Link } from 'react-router-dom';

export default function Header() {
  return (
    <header className="site-header">
      <div className="container">
        <Link to="/">
          <span className="site-logo">LAAM</span>
        </Link>
        <span className="site-tagline">South Asian Fashion Marketplace</span>
      </div>
    </header>
  );
}
