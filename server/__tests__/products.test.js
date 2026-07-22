const request = require('supertest');
const app = require('../index');
const {
  _getEffectivePrice,
  _getPriceBreakdown,
  _getArrivalDate,
} = require('../controllers/productController');

describe('Product API', () => {
  describe('GET /api/products', () => {
    it('returns all products', async () => {
      const res = await request(app).get('/api/products');
      expect(res.status).toBe(200);
      expect(res.body.products).toBeDefined();
      expect(res.body.total).toBeGreaterThan(0);
    });

    it('returns products filtered by category', async () => {
      const res = await request(app).get('/api/products?category=Lawn Suits');
      expect(res.status).toBe(200);
      res.body.products.forEach(p => {
        expect(p.category.toLowerCase()).toBe('lawn suits');
      });
    });

    it('returns products matching search term', async () => {
      const res = await request(app).get('/api/products?search=silk');
      expect(res.status).toBe(200);
      expect(res.body.products.length).toBeGreaterThan(0);
    });

    it('returns products sorted by price ascending', async () => {
      const res = await request(app).get('/api/products?sort=price_asc');
      expect(res.status).toBe(200);
      const prices = res.body.products.map(p => p.effectivePrice);
      for (let i = 1; i < prices.length; i++) {
        expect(prices[i]).toBeGreaterThanOrEqual(prices[i - 1]);
      }
    });

    it('filters by price range', async () => {
      const res = await request(app).get('/api/products?minPrice=5000&maxPrice=20000');
      expect(res.status).toBe(200);
      res.body.products.forEach(p => {
        expect(p.effectivePrice).toBeGreaterThanOrEqual(5000);
        expect(p.effectivePrice).toBeLessThanOrEqual(20000);
      });
    });
  });

  describe('GET /api/products/:id', () => {
    it('returns full product details', async () => {
      const res = await request(app).get('/api/products/prod_001');
      expect(res.status).toBe(200);
      expect(res.body.id).toBe('prod_001');
      expect(res.body.sizes).toBeDefined();
      expect(res.body.delivery).toBeDefined();
      expect(res.body.priceBreakdown).toBeDefined();
    });

    it('returns 404 for non-existent product', async () => {
      const res = await request(app).get('/api/products/prod_999');
      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/products/:id/availability', () => {
    it('returns size availability', async () => {
      const res = await request(app).get('/api/products/prod_001/availability?size=M');
      expect(res.status).toBe(200);
      expect(res.body.size.requested).toBe('M');
      expect(res.body.size.available).toBe(true);
    });

    it('reports out-of-stock size', async () => {
      const res = await request(app).get('/api/products/prod_001/availability?size=XL');
      expect(res.status).toBe(200);
      expect(res.body.size.available).toBe(false);
    });

    it('returns delivery estimate for a city', async () => {
      const res = await request(app).get('/api/products/prod_001/availability?city=Lahore');
      expect(res.status).toBe(200);
      expect(res.body.delivery.city).toBe('Lahore');
      expect(res.body.delivery.estimatedDays).toBe(3);
      expect(res.body.delivery.freeShipping).toBe(true);
    });

    it('returns express delivery info', async () => {
      const res = await request(app).get('/api/products/prod_001/availability?city=Lahore&express=true');
      expect(res.status).toBe(200);
      expect(res.body.delivery.isExpress).toBe(true);
      expect(res.body.delivery.estimatedDays).toBeLessThan(3);
    });

    it('falls back to Other city for unknown cities', async () => {
      const res = await request(app).get('/api/products/prod_001/availability?city=Peshawar');
      expect(res.status).toBe(200);
      expect(res.body.delivery.city).toBe('Other');
    });

    it('returns combined size + delivery + price', async () => {
      const res = await request(app).get('/api/products/prod_001/availability?size=M&city=Karachi');
      expect(res.status).toBe(200);
      expect(res.body.size).toBeDefined();
      expect(res.body.delivery).toBeDefined();
      expect(res.body.price.total).toBeDefined();
    });

    it('shows low stock urgency', async () => {
      const res = await request(app).get('/api/products/prod_003/availability?size=S');
      expect(res.status).toBe(200);
      expect(res.body.size.stock).toBe(1);
      expect(res.body.size.urgency).toBe('low_stock');
    });
  });

  describe('GET /api/products/:id/similar', () => {
    it('returns alternative products', async () => {
      const res = await request(app).get('/api/products/prod_001/similar');
      expect(res.status).toBe(200);
      expect(res.body.alternatives).toBeDefined();
      res.body.alternatives.forEach(alt => {
        expect(alt.id).not.toBe('prod_001');
        expect(alt.matchReason).toBeDefined();
      });
    });

    it('returns 404 for non-existent product', async () => {
      const res = await request(app).get('/api/products/prod_999/similar');
      expect(res.status).toBe(404);
    });
  });
});

describe('Business Logic', () => {
  it('calculates effective price with discount', () => {
    const product = { basePrice: 10000, discount: { percent: 15, validUntil: '2099-01-01T00:00:00Z' } };
    expect(_getEffectivePrice(product)).toBe(8500);
  });

  it('returns base price when no discount', () => {
    const product = { basePrice: 5000, discount: { percent: 0, validUntil: null } };
    expect(_getEffectivePrice(product)).toBe(5000);
  });

  it('returns base price when discount expired', () => {
    const product = { basePrice: 5000, discount: { percent: 20, validUntil: '2020-01-01T00:00:00Z' } };
    expect(_getEffectivePrice(product)).toBe(5000);
  });

  it('calculates arrival date skipping Sundays', () => {
    const arrival = _getArrivalDate(3);
    expect(arrival.getDay()).not.toBe(0); // Not a Sunday
  });
});
