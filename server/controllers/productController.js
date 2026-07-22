const products = require('../data/products.json');

/**
 * Get all products with optional filtering
 * Supports: category, occasion, minPrice, maxPrice, search
 */
function getAllProducts(req, res) {
  try {
    let result = [...products];
    const { category, occasion, search, minPrice, maxPrice, sort } = req.query;

    if (category) {
      result = result.filter(p =>
        p.category.toLowerCase() === category.toLowerCase()
      );
    }

    if (occasion) {
      result = result.filter(p =>
        p.occasion.toLowerCase().includes(occasion.toLowerCase())
      );
    }

    if (search) {
      const term = search.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.tags.some(t => t.includes(term))
      );
    }

    if (minPrice) {
      result = result.filter(p => getEffectivePrice(p) >= Number(minPrice));
    }
    if (maxPrice) {
      result = result.filter(p => getEffectivePrice(p) <= Number(maxPrice));
    }

    if (sort === 'price_asc') {
      result.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    } else if (sort === 'price_desc') {
      result.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    } else if (sort === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    // Return lightweight listing (no full delivery details)
    const listing = result.map(p => ({
      id: p.id,
      name: p.name,
      brand: p.brand,
      category: p.category,
      fabric: p.fabric,
      occasion: p.occasion,
      image: p.images[0],
      basePrice: p.basePrice,
      currency: p.currency,
      discount: p.discount,
      effectivePrice: getEffectivePrice(p),
      rating: p.rating,
      reviewCount: p.reviewCount,
      hasAvailableSizes: p.sizes.some(s => s.available),
      totalStock: p.sizes.reduce((sum, s) => sum + s.stock, 0),
    }));

    res.json({ products: listing, total: listing.length });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
}

/**
 * Get a single product with full details
 */
function getProductById(req, res) {
  try {
    const product = products.find(p => p.id === req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({
      ...product,
      effectivePrice: getEffectivePrice(product),
      priceBreakdown: getPriceBreakdown(product),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch product' });
  }
}

/**
 * Check availability for a specific product + size + city
 * Returns: stock status, price breakdown, delivery estimate
 */
function checkAvailability(req, res) {
  try {
    const product = products.find(p => p.id === req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const { size, city, express: useExpress } = req.query;

    // Size availability
    let sizeInfo = null;
    if (size) {
      const sizeData = product.sizes.find(
        s => s.label.toLowerCase() === size.toLowerCase()
      );
      if (!sizeData) {
        sizeInfo = { requested: size, available: false, stock: 0, message: 'Size not offered for this product' };
      } else if (!sizeData.available) {
        sizeInfo = { requested: size, available: false, stock: 0, message: 'Currently out of stock' };
      } else {
        const urgency = sizeData.stock <= 2 ? 'low_stock' : sizeData.stock <= 5 ? 'limited' : 'in_stock';
        sizeInfo = {
          requested: size,
          available: true,
          stock: sizeData.stock,
          urgency,
          message: urgency === 'low_stock'
            ? `Only ${sizeData.stock} left — order soon`
            : urgency === 'limited'
            ? `${sizeData.stock} remaining`
            : 'In stock',
        };
      }
    }

    // Delivery estimate
    let deliveryInfo = null;
    if (city) {
      const cityData = product.delivery.cities.find(
        c => c.city.toLowerCase() === city.toLowerCase()
      ) || product.delivery.cities.find(c => c.city === 'Other');

      let estimatedDays = cityData.estimatedDays;
      let shippingCost = cityData.shippingCost;
      let isExpress = false;

      if (useExpress === 'true' && product.delivery.expressAvailable) {
        estimatedDays = Math.max(1, estimatedDays - product.delivery.expressDaysReduction);
        shippingCost += product.delivery.expressSurcharge;
        isExpress = true;
      }

      const arrivalDate = getArrivalDate(estimatedDays);

      deliveryInfo = {
        city: cityData.city,
        estimatedDays,
        arrivalDate: arrivalDate.toISOString().split('T')[0],
        arrivalFormatted: formatDate(arrivalDate),
        shippingCost,
        freeShipping: shippingCost === 0,
        expressAvailable: product.delivery.expressAvailable,
        isExpress,
        expressSurcharge: product.delivery.expressSurcharge,
      };
    }

    // Price breakdown
    const priceBreakdown = getPriceBreakdown(product);
    if (deliveryInfo) {
      priceBreakdown.shipping = deliveryInfo.shippingCost;
      priceBreakdown.total = priceBreakdown.finalPrice + deliveryInfo.shippingCost;
    }

    res.json({
      productId: product.id,
      productName: product.name,
      size: sizeInfo,
      delivery: deliveryInfo,
      price: priceBreakdown,
      returnPolicy: product.returnPolicy,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to check availability' });
  }
}

/**
 * Get similar/alternative products based on tags, category, occasion, and price range
 */
function getSimilarProducts(req, res) {
  try {
    const product = products.find(p => p.id === req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const scored = products
      .filter(p => p.id !== product.id)
      .map(p => {
        let score = 0;
        // Same category = strong signal
        if (p.category === product.category) score += 3;
        // Overlapping occasion
        if (p.occasion.split(' / ').some(o => product.occasion.includes(o))) score += 2;
        // Overlapping tags
        const tagOverlap = p.tags.filter(t => product.tags.includes(t)).length;
        score += tagOverlap;
        // Similar price range (within 50%)
        const priceDiff = Math.abs(getEffectivePrice(p) - getEffectivePrice(product)) / getEffectivePrice(product);
        if (priceDiff < 0.3) score += 2;
        else if (priceDiff < 0.5) score += 1;
        // Has available sizes = better alternative
        if (p.sizes.some(s => s.available)) score += 1;

        return { product: p, score };
      })
      .filter(item => item.score >= 2)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map(item => ({
        id: item.product.id,
        name: item.product.name,
        brand: item.product.brand,
        category: item.product.category,
        image: item.product.images[0],
        basePrice: item.product.basePrice,
        effectivePrice: getEffectivePrice(item.product),
        currency: item.product.currency,
        discount: item.product.discount,
        rating: item.product.rating,
        reviewCount: item.product.reviewCount,
        hasAvailableSizes: item.product.sizes.some(s => s.available),
        matchReason: getMatchReason(product, item.product),
      }));

    res.json({ alternatives: scored });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch similar products' });
  }
}

// ─── Helpers ────────────────────────────────────────────

function getEffectivePrice(product) {
  if (product.discount && product.discount.percent > 0) {
    const discountValid = !product.discount.validUntil || new Date(product.discount.validUntil) > new Date();
    if (discountValid) {
      return Math.round(product.basePrice * (1 - product.discount.percent / 100));
    }
  }
  return product.basePrice;
}

function getPriceBreakdown(product) {
  const effective = getEffectivePrice(product);
  const savings = product.basePrice - effective;
  const discountActive = savings > 0;
  return {
    basePrice: product.basePrice,
    discountPercent: discountActive ? product.discount.percent : 0,
    discountAmount: savings,
    discountValidUntil: discountActive ? product.discount.validUntil : null,
    finalPrice: effective,
    currency: product.currency,
  };
}

function getArrivalDate(days) {
  const date = new Date();
  let remaining = days;
  while (remaining > 0) {
    date.setDate(date.getDate() + 1);
    // Skip Sundays (index 0)
    if (date.getDay() !== 0) remaining--;
  }
  return date;
}

function formatDate(date) {
  return date.toLocaleDateString('en-PK', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function getMatchReason(original, similar) {
  if (similar.category === original.category) return 'Same category';
  const sharedOccasion = similar.occasion.split(' / ').find(o => original.occasion.includes(o));
  if (sharedOccasion) return `Also for ${sharedOccasion}`;
  return 'Similar style';
}

module.exports = {
  getAllProducts,
  getProductById,
  checkAvailability,
  getSimilarProducts,
  // Export helpers for testing
  _getEffectivePrice: getEffectivePrice,
  _getPriceBreakdown: getPriceBreakdown,
  _getArrivalDate: getArrivalDate,
};
