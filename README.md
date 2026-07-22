# LAAM — Product Discovery & Purchase Confidence

A full-stack MERN application that helps customers make confident purchase decisions on a South Asian fashion marketplace.

---

## 1. Problem Understanding

Customers on fashion marketplaces like LAAM often hesitate before adding a product to cart because they face multiple uncertainties simultaneously:

- **"Is my size even available?"** — Sizes go out of stock frequently, and customers don't want to invest time in a product they can't buy.
- **"What will I actually pay?"** — Base price, discounts, shipping costs, and express fees make the final amount unclear.
- **"When will it arrive?"** — Delivery promises vary by city and aren't always visible upfront.
- **"Is there something better?"** — Browsing fatigue leads to decision paralysis.

**The specific pain point I chose to solve:** Eliminating the gap between "I like this product" and "I'm ready to buy it" by surfacing all purchase-critical information in a single, real-time **Confidence Panel** that updates as the customer selects their size and delivery city.

---

## 2. Scope

### What I Built
- **Product catalog page** with search, sort, and stock indicators
- **Product detail page** with full purchase confidence flow:
  - Size selector with real-time stock urgency (low stock / limited / in stock)
  - City-based delivery estimator with express toggle
  - **Confidence Panel** — a live summary showing size availability, delivery date, total price breakdown, and return policy
  - Similar products section for alternatives
- **RESTful API** with 4 endpoints serving product data, availability checks, and similarity scoring
- **20 passing backend tests** covering all endpoints and business logic

### What I Intentionally Did Not Build
- **Authentication / user accounts** — not relevant to the purchase confidence problem
- **Actual checkout / payment** — the focus is pre-purchase confidence, not the transaction
- **Database (MongoDB)** — used JSON file as data store since mock data is sufficient; the controller pattern makes swapping to MongoDB straightforward
- **Image uploads** — used gradient placeholders; real images would come from a CDN
- **Wishlist persistence** — button is present as UI affordance but not wired to storage
- **Server-side rendering** — not needed for this scope

---

## 3. User Flow

1. **Customer lands on the catalog** → sees products with instant stock status badges (In Stock / Low Stock / Sold Out), prices with discounts, and ratings
2. **Customer searches or sorts** → narrows down by keyword, price, or rating
   - If the customer clears the search, the catalog automatically resets to show all products with a visible ✕ clear button for discoverability
3. **Customer clicks a product** → sees full detail page with description, price, and sizes
4. **Customer selects a size** → immediately sees stock urgency ("Only 2 left — order soon")
5. **Customer selects their city** → delivery estimate and shipping cost appear; express toggle offered if available
6. **Confidence Panel renders** — a unified summary showing:
   - Size availability with urgency signal
   - Delivery date with shipping cost
   - Total price (product + discount + shipping) with discount expiry warning
   - Return policy
7. **Customer sees "Ready to Purchase"** (or "Review Before Purchasing" if something needs attention)
8. **If product doesn't fit needs** → similar alternatives appear below with match reasons

---

## 4. Technical Approach

### Frontend Structure
```
client/src/
├── components/
│   ├── Header.jsx           — Site header with logo
│   ├── ProductCard.jsx      — Reusable card for catalog + alternatives
│   └── ConfidencePanel.jsx  — Core UX: real-time purchase confidence signals
├── pages/
│   ├── CatalogPage.jsx      — Product listing with search/sort
│   └── ProductPage.jsx      — Product detail with confidence flow
├── hooks/
│   └── useProduct.js        — Custom hooks for data fetching + availability checks
├── utils/
│   ├── api.js               — API client
│   └── format.js            — Price formatting, star rendering
└── styles/
    └── global.css           — Design system (South Asian textile-inspired palette)
```

### Backend/API Structure
```
server/
├── index.js                  — Express app setup, CORS, error handling
├── routes/products.js        — Route definitions
├── controllers/productController.js  — All business logic
├── data/products.json        — Mock data (8 realistic products)
└── __tests__/products.test.js — 20 tests
```

### API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/products` | List products with search, filter, sort |
| GET | `/api/products/:id` | Full product detail with price breakdown |
| GET | `/api/products/:id/availability` | Real-time size + city + price check |
| GET | `/api/products/:id/similar` | Scored alternative products |

### Data Model

Each product contains:
- **Identity**: id, name, brand, category, description, fabric, occasion, tags
- **Pricing**: basePrice, currency, discount (percent + validUntil)
- **Inventory**: sizes array (label, available, stock count)
- **Logistics**: delivery per city (estimatedDays, shippingCost), express options
- **Trust**: rating, reviewCount, returnPolicy

### Key Technical Decisions

1. **Availability as a separate endpoint** — The `/availability` endpoint accepts size + city + express as query params and returns a unified confidence response. This keeps the product detail lightweight and lets the frontend make incremental checks as the user interacts.

2. **Similarity scoring algorithm** — Rather than simple category matching, products are scored on category overlap (+3), occasion overlap (+2), tag overlap (+1 each), price proximity (+1-2), and stock availability (+1). This produces meaningful alternatives.

3. **Delivery date calculation skips Sundays** — A small but realistic touch that makes delivery estimates more accurate.

4. **Discount validity checking** — Server checks `validUntil` timestamp on each request, so expired discounts are automatically excluded without manual data updates.

5. **Stock urgency tiers** — Stock levels map to urgency signals: ≤2 = "low_stock", ≤5 = "limited", >5 = "in_stock". This drives both the confidence panel and product cards.

### Assumptions
- Currency is PKR (Pakistani Rupees) since LAAM focuses on South Asian fashion
- Delivery cities are limited to major metros + "Other" for simplicity
- Express delivery reduces days by a fixed amount per product
- Business days exclude Sundays only (not public holidays)

---

## 5. How to Run

### Prerequisites
- Node.js 18+
- npm

### Setup

```bash
# Clone and install
cd laam-purchase-confidence
npm run install:all

# Run both server and client
npm run dev
```

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

### Run individually

```bash
npm run server   # API on port 5000
npm run client   # React on port 3000 (proxies /api to 5000)
```

---

## 6. Tests

**20 backend tests** covering:

```bash
npm test
```

- **Product listing**: returns all products, filters by category, search, price range, sorts correctly
- **Product detail**: returns full details, 404 for missing products
- **Availability checks**: size availability, out-of-stock detection, city delivery estimates, express delivery, unknown city fallback, combined size + delivery + price, low stock urgency
- **Similar products**: returns scored alternatives, excludes current product, 404 handling
- **Business logic**: effective price with/without discount, expired discounts, arrival date Sunday-skipping

### What I Would Test Next (If More Time)
1. **Frontend component tests** — ConfidencePanel rendering with different availability states (all good, size unavailable, low stock)
2. **Integration tests** — full flow from catalog → product → size selection → confidence panel render
3. **Edge cases** — products with only one size (Free Size), products with no express delivery, all sizes sold out

---

## 7. Tradeoffs

| Decision | Tradeoff | Rationale |
|----------|----------|-----------|
| JSON file instead of MongoDB | No persistence, no concurrent writes | Assessment scope; controller layer is DB-agnostic and easy to swap |
| Inline styles in some React components | Less maintainable than CSS modules | Faster iteration for a prototype; global.css handles the design system |
| Gradient placeholders instead of real images | Less visual fidelity | Images would come from a CDN in production; the UX flow is what matters |
| Limited to 4 cities | Doesn't cover all of Pakistan | Demonstrates the pattern; production would use a full city database |
| No debounce on availability checks | Extra API calls during rapid selection | Calls are fast with in-memory data; would add debounce with real DB |
| No client-side state management (Redux/Zustand) | Props threading | App is small enough that React state + custom hooks are sufficient |
| Search reset on clear input | Required extra handler + clear button instead of simple onChange | Clearing the search input now auto-resets to all products instead of staying stuck on filtered results — fixes a common marketplace UX pitfall |

---

## 8. Future Improvements

**If this were going to production:**

1. **MongoDB integration** — Replace JSON with MongoDB for persistence, indexing, and concurrent access. The controller pattern makes this a clean swap.
2. **Real image handling** — Product image uploads with CDN delivery, image optimization, and lazy loading.
3. **Pincode-based delivery** — Replace city dropdown with pincode input for accurate delivery estimates via logistics API integration.
4. **Size guide** — Body measurement chart and fit recommendations per brand (brands size differently).
5. **Inventory webhooks** — Real-time stock updates via WebSocket so the confidence panel reflects live inventory.
6. **Price history** — Show price trend to build confidence that current price is fair.
7. **Reviews with size feedback** — "Runs small", "True to size" tags extracted from reviews.
8. **A/B testing** — Test confidence panel placement, information ordering, and urgency messaging.
9. **Performance** — Redis caching for availability checks, CDN for static assets, SSR for SEO.
10. **Accessibility** — Full ARIA labels, keyboard navigation, screen reader testing.

---

## 9. AI Usage

### Tools Used
- **Claude (Anthropic)** — Code generation, architecture decisions, data modeling

### What AI Helped With
- Generating the initial project structure and boilerplate
- Creating realistic mock product data with South Asian fashion context
- Writing the CSS design system
- Generating test cases for edge cases
- Drafting this README structure

### What I Reviewed and Changed Manually
- **Similarity scoring algorithm** — AI's initial version only matched by category. I added multi-factor scoring (tags, price proximity, occasion, stock availability) to produce meaningful alternatives.
- **Confidence Panel UX** — Restructured the information hierarchy to lead with the most actionable signal (size availability) rather than price.
- **Stock urgency tiers** — Added the low_stock/limited/in_stock tiering system; AI initially only had a binary available/unavailable.
- **Delivery date calculation** — Added Sunday-skipping logic; AI's initial version was a simple date addition.
- **Data model** — Reviewed and enriched product data to include realistic Pakistani fashion brands, appropriate price points in PKR, and culturally relevant occasion types.

### One Example of Correcting AI Output
**AI initially generated the availability endpoint returning just `{ available: true/false }`.** I rejected this because it doesn't build confidence — a boolean tells you nothing about urgency, alternatives, or what to do next. I redesigned it to return a rich response with stock count, urgency level, human-readable message, delivery date, full price breakdown including shipping, and return policy — all in one call. This became the data contract that powers the Confidence Panel, which is the core feature of the application.

---

## Audit Trail

See [AUDIT_TRAIL.md](./AUDIT_TRAIL.md) for a detailed log of all AI-assisted activities during development.
