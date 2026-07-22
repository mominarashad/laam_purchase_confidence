import { useState } from 'react';
import { useProducts } from '../hooks/useProduct';
import ProductCard from '../components/ProductCard';

const SORT_OPTIONS = [
  { value: '', label: 'Relevance' },
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
  { value: 'rating', label: 'Top Rated' },
];

export default function CatalogPage() {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('');
  const [activeSearch, setActiveSearch] = useState('');

  const params = {};
  if (activeSearch) params.search = activeSearch;
  if (sort) params.sort = sort;

  const { data, loading, error } = useProducts(params);

  const handleSearch = (e) => {
    e.preventDefault();
    setActiveSearch(search);
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearch(value);
    if (value === '') {
      setActiveSearch('');
    }
  };

  const clearSearch = () => {
    setSearch('');
    setActiveSearch('');
  };

  return (
    <div className="container" style={{ paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-2xl)' }}>
      <div style={{ marginBottom: 'var(--space-xl)' }}>
        <h1 className="section-title" style={{ fontSize: '2rem', marginBottom: 'var(--space-sm)' }}>
          Discover Your Style
        </h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: 520 }}>
          Browse curated South Asian fashion with full confidence — check size, price, and delivery before you decide.
        </p>
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex',
        gap: 'var(--space-md)',
        marginBottom: 'var(--space-xl)',
        flexWrap: 'wrap',
        alignItems: 'center',
      }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 'var(--space-sm)', flex: 1, minWidth: 240 }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <input
              type="text"
              placeholder="Search by name, brand, or fabric..."
              value={search}
              onChange={handleSearchChange}
              style={{
                width: '100%',
                padding: '10px 16px',
                paddingRight: search ? '36px' : '16px',
                border: '2px solid var(--border-light)',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.95rem',
                fontFamily: 'var(--font-body)',
              }}
            />
            {search && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '1.1rem',
                  color: 'var(--text-muted)',
                  padding: '2px 6px',
                  lineHeight: 1,
                  borderRadius: '50%',
                }}
              >
                ✕
              </button>
            )}
          </div>
          <button type="submit" className="btn btn--primary btn--sm">Search</button>
        </form>

        <select
          value={sort}
          onChange={e => setSort(e.target.value)}
          className="city-select"
          style={{ maxWidth: 200 }}
        >
          {SORT_OPTIONS.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {/* Results */}
      {loading && (
        <div className="product-grid">
          {[1,2,3,4].map(i => (
            <div key={i} className="card" style={{ height: 340 }}>
              <div className="skeleton" style={{ height: 200 }} />
              <div style={{ padding: 16 }}>
                <div className="skeleton" style={{ height: 16, width: '70%', marginBottom: 8 }} />
                <div className="skeleton" style={{ height: 14, width: '40%' }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {error && <p style={{ color: 'var(--alert-red)' }}>Failed to load products. Please try again.</p>}

      {data && (
        <>
          <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-md)', fontSize: '0.9rem' }}>
            {data.total} product{data.total !== 1 ? 's' : ''} found
          </p>
          <div className="product-grid">
            {data.products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          {data.products.length === 0 && (
            <p style={{ textAlign: 'center', padding: 'var(--space-2xl)', color: 'var(--text-muted)' }}>
              No products match your search. Try a different term.
            </p>
          )}
        </>
      )}
    </div>
  );
}