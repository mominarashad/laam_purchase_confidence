import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProduct, useAvailability, useSimilarProducts } from '../hooks/useProduct';
import { formatPrice, renderStars } from '../utils/format';
import ConfidencePanel from '../components/ConfidencePanel';
import ProductCard from '../components/ProductCard';

const CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Other'];

export default function ProductPage() {
  const { id } = useParams();
  const { product, loading, error } = useProduct(id);
  const { result: availability, loading: avLoading, check } = useAvailability(id);
  const { alternatives } = useSimilarProducts(id);

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [useExpress, setUseExpress] = useState(false);

  // Auto-check availability when selections change
  useEffect(() => {
    if (!product) return;
    const params = {};
    if (selectedSize) params.size = selectedSize;
    if (selectedCity) params.city = selectedCity;
    if (useExpress) params.express = 'true';
    if (selectedSize || selectedCity) {
      check(params);
    }
  }, [selectedSize, selectedCity, useExpress, product]);

  // Auto-select first available size
  useEffect(() => {
    if (product && !selectedSize) {
      const firstAvailable = product.sizes.find(s => s.available);
      if (firstAvailable) setSelectedSize(firstAvailable.label);
    }
  }, [product]);

  if (loading) return <LoadingSkeleton />;
  if (error) return (
    <div className="container" style={{ padding: 'var(--space-2xl) 0', textAlign: 'center' }}>
      <p style={{ color: 'var(--alert-red)', marginBottom: 'var(--space-md)' }}>Failed to load product.</p>
      <Link to="/" className="btn btn--secondary btn--sm">Back to Catalog</Link>
    </div>
  );
  if (!product) return null;

  const hasDiscount = product.discount?.percent > 0;
  const allSoldOut = product.sizes.every(s => !s.available);
  const canAddToCart = selectedSize && !allSoldOut &&
    product.sizes.find(s => s.label === selectedSize)?.available;

  return (
    <div className="container" style={{ paddingTop: 'var(--space-lg)', paddingBottom: 'var(--space-2xl)' }}>
      {/* Breadcrumb */}
      <nav style={{ marginBottom: 'var(--space-lg)', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        <Link to="/" style={{ color: 'var(--deep-wine)' }}>All Products</Link>
        <span style={{ margin: '0 8px' }}>›</span>
        <span>{product.category}</span>
        <span style={{ margin: '0 8px' }}>›</span>
        <span>{product.name}</span>
      </nav>

      {/* Main layout: Image + Details */}
      <div className="product-detail-layout" style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 'var(--space-xl)',
        marginBottom: 'var(--space-2xl)',
      }}>
        {/* Left: Product Image */}
        <div>
          <div style={{
            background: `linear-gradient(135deg, var(--deep-wine) 0%, #8A9A7B 100%)`,
            borderRadius: 'var(--radius-lg)',
            height: 480,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}>
            <span style={{
              color: 'rgba(255,255,255,0.85)',
              fontFamily: 'var(--font-display)',
              fontSize: '1.5rem',
              textAlign: 'center',
              padding: '0 var(--space-xl)',
              lineHeight: 1.4,
            }}>
              {product.name}
            </span>
            {hasDiscount && (
              <span className="badge badge--discount" style={{
                position: 'absolute', top: 16, left: 16, fontSize: '0.9rem', padding: '4px 14px',
              }}>
                {product.discount.percent}% OFF
              </span>
            )}
          </div>

          {/* Product meta */}
          <div style={{ marginTop: 'var(--space-md)', display: 'flex', gap: 'var(--space-lg)', flexWrap: 'wrap' }}>
            <MetaItem label="Brand" value={product.brand} />
            <MetaItem label="Fabric" value={product.fabric} />
            <MetaItem label="Occasion" value={product.occasion} />
          </div>
        </div>

        {/* Right: Purchase Confidence Panel */}
        <div>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.75rem',
            fontWeight: 700,
            lineHeight: 1.3,
            marginBottom: 'var(--space-sm)',
          }}>
            {product.name}
          </h1>

          <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-md)', lineHeight: 1.6 }}>
            {product.description}
          </p>

          {/* Rating */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-lg)' }}>
            <span className="stars" style={{ fontSize: '1.1rem' }}>{renderStars(product.rating)}</span>
            <span className="rating-text">{product.rating} · {product.reviewCount} reviews</span>
          </div>

          {/* Price */}
          <div style={{ marginBottom: 'var(--space-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-sm)' }}>
              <span className="price-final">
                {formatPrice(product.effectivePrice)}
              </span>
              {hasDiscount && (
                <span className="price-original">
                  {formatPrice(product.basePrice)}
                </span>
              )}
            </div>
            {hasDiscount && (
              <p className="price-savings" style={{ marginTop: 4 }}>
                You save {formatPrice(product.priceBreakdown.discountAmount)} · Offer ends {new Date(product.discount.validUntil).toLocaleDateString('en-PK', { month: 'short', day: 'numeric' })}
              </p>
            )}
          </div>

          {/* SIZE SELECTION */}
          <div style={{ marginBottom: 'var(--space-lg)' }}>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: 'var(--space-sm)', fontSize: '0.9rem' }}>
              Select Size
            </label>
            <div className="size-grid">
              {product.sizes.map(s => (
                <button
                  key={s.label}
                  className={`size-btn ${
                    selectedSize === s.label ? 'size-btn--selected' : ''
                  } ${!s.available ? 'size-btn--disabled' : ''}`}
                  onClick={() => s.available && setSelectedSize(s.label)}
                  disabled={!s.available}
                  title={!s.available ? 'Out of stock' : `${s.stock} available`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            {/* Stock urgency under size selector */}
            {availability?.size && availability.size.available && (
              <p style={{
                marginTop: 'var(--space-sm)',
                fontSize: '0.85rem',
                fontWeight: 500,
                color: availability.size.urgency === 'low_stock' ? '#E65100' :
                       availability.size.urgency === 'limited' ? '#F57F17' : 'var(--success-green)',
              }}>
                {availability.size.message}
              </p>
            )}
            {availability?.size && !availability.size.available && (
              <p style={{ marginTop: 'var(--space-sm)', fontSize: '0.85rem', color: 'var(--alert-red)' }}>
                {availability.size.message}
              </p>
            )}
          </div>

          {/* CITY / DELIVERY */}
          <div style={{ marginBottom: 'var(--space-lg)' }}>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: 'var(--space-sm)', fontSize: '0.9rem' }}>
              Deliver To
            </label>
            <select
              className="city-select"
              value={selectedCity}
              onChange={e => setSelectedCity(e.target.value)}
            >
              <option value="">Select your city</option>
              {CITIES.map(c => (
                <option key={c} value={c}>{c === 'Other' ? 'Other City' : c}</option>
              ))}
            </select>

            {/* Express toggle */}
            {selectedCity && product.delivery.expressAvailable && (
              <div className="toggle-row" style={{ marginTop: 'var(--space-md)' }}>
                <button
                  className={`toggle ${useExpress ? 'toggle--active' : ''}`}
                  onClick={() => setUseExpress(!useExpress)}
                  aria-label="Toggle express delivery"
                />
                <span className="toggle-label">
                  Express delivery (+{formatPrice(product.delivery.expressSurcharge)})
                </span>
                <span className="badge badge--express" style={{ marginLeft: 4, fontSize: '0.7rem' }}>FASTER</span>
              </div>
            )}
          </div>

          {/* CONFIDENCE PANEL — the key feature */}
          {(selectedSize || selectedCity) && (
            <ConfidencePanel
              availability={availability}
              loading={avLoading}
              product={product}
              selectedSize={selectedSize}
              selectedCity={selectedCity}
              useExpress={useExpress}
            />
          )}

          {/* CTA Buttons */}
          <div style={{ display: 'flex', gap: 'var(--space-md)', marginTop: 'var(--space-lg)' }}>
            <button
              className="btn btn--primary"
              disabled={!canAddToCart}
              style={{ flex: 1 }}
            >
              {allSoldOut ? 'Sold Out' : !selectedSize ? 'Select a Size' : 'Add to Cart'}
            </button>
            <button className="btn btn--secondary" style={{ flex: 0 }}>
              ♡
            </button>
          </div>

          {/* Return Policy */}
          <p style={{
            marginTop: 'var(--space-md)',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
            textAlign: 'center',
          }}>
            🔄 {product.returnPolicy}
          </p>
        </div>
      </div>

      {/* SIMILAR PRODUCTS */}
      {alternatives.length > 0 && (
        <section style={{ marginTop: 'var(--space-xl)' }}>
          <h2 className="section-title">You Might Also Like</h2>
          <div className="product-grid">
            {alternatives.map(alt => (
              <ProductCard key={alt.id} product={alt} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function MetaItem({ label, value }) {
  return (
    <div>
      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        {label}
      </span>
      <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>{value}</p>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="container" style={{ paddingTop: 'var(--space-xl)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-xl)' }}>
        <div className="skeleton" style={{ height: 480, borderRadius: 'var(--radius-lg)' }} />
        <div>
          <div className="skeleton" style={{ height: 32, width: '80%', marginBottom: 16 }} />
          <div className="skeleton" style={{ height: 16, width: '60%', marginBottom: 24 }} />
          <div className="skeleton" style={{ height: 40, width: '40%', marginBottom: 24 }} />
          <div className="skeleton" style={{ height: 44, width: '100%', marginBottom: 16 }} />
          <div className="skeleton" style={{ height: 44, width: '100%' }} />
        </div>
      </div>
    </div>
  );
}
