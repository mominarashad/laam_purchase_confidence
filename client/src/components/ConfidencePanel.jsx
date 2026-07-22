import { formatPrice } from '../utils/format';

export default function ConfidencePanel({ availability, loading, product, selectedSize, selectedCity, useExpress }) {
  if (loading) {
    return (
      <div className="confidence-panel" style={{ opacity: 0.6 }}>
        <div style={{ textAlign: 'center', padding: 'var(--space-md)', color: 'var(--text-muted)' }}>
          Checking availability...
        </div>
      </div>
    );
  }

  if (!availability) return null;

  const { size, delivery, price } = availability;
  const allGood = size?.available !== false && delivery && price;

  return (
    <div className="confidence-panel">
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-sm)',
        marginBottom: 'var(--space-md)',
        paddingBottom: 'var(--space-md)',
        borderBottom: '1px solid var(--border-light)',
      }}>
        <span style={{ fontSize: '1.2rem' }}>{allGood ? '✅' : '⚠️'}</span>
        <span style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 600,
          fontSize: '1.05rem',
        }}>
          {allGood ? 'Ready to Purchase' : 'Review Before Purchasing'}
        </span>
      </div>

      {/* Size Confidence */}
      {size && (
        <div className="confidence-row">
          <div className={`confidence-icon ${size.available ? 'confidence-icon--ok' : 'confidence-icon--error'}`}>
            {size.available ? '📏' : '✕'}
          </div>
          <div>
            <div className="confidence-label">Size Availability</div>
            <div className="confidence-value">
              {size.available ? (
                <>
                  Size {size.requested} is available
                  {size.urgency === 'low_stock' && (
                    <span className="badge badge--stock-low" style={{ marginLeft: 8 }}>
                      Only {size.stock} left
                    </span>
                  )}
                  {size.urgency === 'limited' && (
                    <span className="badge badge--stock-low" style={{ marginLeft: 8 }}>
                      {size.stock} remaining
                    </span>
                  )}
                </>
              ) : (
                <span style={{ color: 'var(--alert-red)' }}>
                  Size {size.requested} — {size.message}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delivery Confidence */}
      {delivery && (
        <div className="confidence-row">
          <div className={`confidence-icon ${delivery.estimatedDays <= 3 ? 'confidence-icon--ok' : 'confidence-icon--warn'}`}>
            🚚
          </div>
          <div>
            <div className="confidence-label">Delivery Estimate</div>
            <div className="confidence-value">
              Arrives by {delivery.arrivalFormatted}
              {delivery.isExpress && (
                <span className="badge badge--express" style={{ marginLeft: 8 }}>Express</span>
              )}
            </div>
            <div className="confidence-detail">
              {delivery.estimatedDays} business day{delivery.estimatedDays !== 1 ? 's' : ''} to {delivery.city}
              {delivery.freeShipping ? (
                <span style={{ color: 'var(--success-green)', fontWeight: 600 }}> · Free shipping</span>
              ) : (
                <span> · Shipping: {formatPrice(delivery.shippingCost)}</span>
              )}
            </div>
            {!delivery.isExpress && delivery.expressAvailable && (
              <div className="confidence-detail" style={{ fontStyle: 'italic' }}>
                Express available — get it {product.delivery.expressDaysReduction} day{product.delivery.expressDaysReduction > 1 ? 's' : ''} sooner
              </div>
            )}
          </div>
        </div>
      )}

      {/* Price Confidence */}
      {price && (
        <div className="confidence-row">
          <div className="confidence-icon confidence-icon--ok">💰</div>
          <div>
            <div className="confidence-label">Total Price</div>
            <div className="confidence-value" style={{ fontSize: '1.1rem', color: 'var(--deep-wine)' }}>
              {formatPrice(price.total || price.finalPrice)}
            </div>
            <div className="confidence-detail">
              {price.discountPercent > 0 && (
                <span>
                  {formatPrice(price.basePrice)} − {price.discountPercent}% discount
                  {delivery && delivery.shippingCost > 0 && ` + ${formatPrice(delivery.shippingCost)} shipping`}
                </span>
              )}
              {price.discountPercent === 0 && delivery && delivery.shippingCost > 0 && (
                <span>Product: {formatPrice(price.finalPrice)} + Shipping: {formatPrice(delivery.shippingCost)}</span>
              )}
              {price.discountPercent === 0 && (!delivery || delivery.shippingCost === 0) && (
                <span>No additional charges</span>
              )}
            </div>
            {price.discountValidUntil && (
              <div className="confidence-detail" style={{ color: 'var(--alert-red)', fontWeight: 500 }}>
                Discount ends {new Date(price.discountValidUntil).toLocaleDateString('en-PK', { month: 'short', day: 'numeric' })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Return Policy */}
      <div className="confidence-row">
        <div className="confidence-icon confidence-icon--ok">🔄</div>
        <div>
          <div className="confidence-label">Return Policy</div>
          <div className="confidence-value">{availability.returnPolicy}</div>
        </div>
      </div>
    </div>
  );
}
