import { Link } from 'react-router-dom';
import { formatPrice, renderStars } from '../utils/format';

export default function ProductCard({ product }) {
  const hasDiscount = product.discount?.percent > 0;
  const lowStock = product.totalStock > 0 && product.totalStock <= 5;

  return (
    <Link to={`/product/${product.id}`} style={{ textDecoration: 'none' }}>
      <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Image placeholder */}
        <div style={{
          height: 220,
          background: `linear-gradient(135deg, var(--deep-wine) 0%, ${getCategoryColor(product.category)} 100%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}>
          <span style={{
            color: 'rgba(255,255,255,0.9)',
            fontFamily: 'var(--font-display)',
            fontSize: '1rem',
            textAlign: 'center',
            padding: '0 var(--space-md)',
          }}>
            {product.name}
          </span>

          {/* Discount badge */}
          {hasDiscount && (
            <span className="badge badge--discount" style={{ position: 'absolute', top: 12, right: 12 }}>
              {product.discount.percent}% OFF
            </span>
          )}
        </div>

        {/* Info */}
        <div style={{ padding: 'var(--space-md)', flex: 1, display: 'flex', flexDirection: 'column' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 2 }}>
            {product.brand}
          </p>
          <h3 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.05rem',
            fontWeight: 600,
            marginBottom: 'var(--space-sm)',
            lineHeight: 1.3,
          }}>
            {product.name}
          </h3>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)' }}>
            <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--deep-wine)' }}>
              {formatPrice(product.effectivePrice, product.currency)}
            </span>
            {hasDiscount && (
              <span className="price-original" style={{ fontSize: '0.85rem' }}>
                {formatPrice(product.basePrice, product.currency)}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)' }}>
            <span className="stars">{renderStars(product.rating)}</span>
            <span className="rating-text">{product.rating} ({product.reviewCount})</span>
          </div>

          <div style={{ marginTop: 'auto' }}>
            {!product.hasAvailableSizes ? (
              <span className="badge badge--out">Sold Out</span>
            ) : lowStock ? (
              <span className="badge badge--stock-low">Low Stock</span>
            ) : (
              <span className="badge badge--stock-ok">In Stock</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

function getCategoryColor(category) {
  const colors = {
    'Anarkali Suits': '#2E7D32',
    'Lawn Suits': '#E8A0BF',
    'Sherwanis': '#1565C0',
    'Sarees': '#F5E6CC',
    'Dupatta Sets': '#8A9A7B',
    'Lehengas': '#C62828',
    'Shalwar Kameez': '#00897B',
    'Gharara Sets': '#8E6BAA',
  };
  return colors[category] || '#666';
}
