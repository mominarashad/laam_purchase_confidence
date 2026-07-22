# AI Audit Trail

This document logs all AI-assisted activities during the development of this project.

## Session: Initial Development

**AI Tool Used:** Claude (Anthropic)

---

### Activity 1: Project Architecture & Scaffolding
- **Time:** Start of session
- **AI Contribution:** Generated project directory structure, package.json files, Vite config, Express server boilerplate
- **Human Review:** Approved structure. Added proxy config for Vite to forward `/api` calls to Express backend.
- **Outcome:** Clean MERN project scaffold with clear separation of concerns

### Activity 2: Data Model Design
- **Time:** Early session
- **AI Contribution:** Proposed initial product schema with basic fields (name, price, sizes)
- **Human Review:** Significantly enriched the model:
  - Added delivery estimation per city (not just a flat "ships in X days")
  - Added express delivery options with surcharge and days reduction
  - Added discount validity timestamps (not just a percentage)
  - Added stock counts per size (not just available/unavailable boolean)
  - Used realistic Pakistani fashion brands (Khaadi, Sapphire, Maria B, HSY, Gul Ahmed, etc.)
  - Set prices in PKR at realistic price points for each product tier
- **Outcome:** Rich data model supporting the confidence panel feature

### Activity 3: Mock Product Data Generation
- **Time:** Early session
- **AI Contribution:** Generated 8 product entries with South Asian fashion context
- **Human Review:** Verified brand names, price ranges, fabric types, and occasion categories are culturally accurate. Adjusted stock levels to create interesting edge cases (some sold out sizes, some low stock, one free-size product).
- **Outcome:** Realistic test data covering diverse scenarios

### Activity 4: Backend API Implementation
- **Time:** Mid session
- **AI Contribution:** Generated Express routes and controller with CRUD operations
- **Human Review & Changes:**
  - **Rejected** simple boolean availability response → redesigned as rich confidence response
  - **Added** stock urgency tiers (low_stock ≤2, limited ≤5, in_stock >5)
  - **Added** Sunday-skipping in delivery date calculation
  - **Added** multi-factor similarity scoring (was category-only)
  - **Added** discount expiry checking against current timestamp
  - **Added** fallback to "Other" city for unrecognized locations
- **Outcome:** Four well-designed API endpoints with business logic

### Activity 5: Backend Test Suite
- **Time:** Mid session
- **AI Contribution:** Generated initial test structure with supertest
- **Human Review:** Added additional test cases for:
  - Price range filtering
  - Low stock urgency detection
  - Express delivery calculations
  - Unknown city fallback behavior
  - Expired discount handling
- **Outcome:** 20 passing tests covering endpoints and business logic

### Activity 6: Frontend Component Architecture
- **Time:** Mid session
- **AI Contribution:** Proposed component breakdown and routing structure
- **Human Review:** Approved. Structured around two pages (Catalog, Product Detail) with shared ProductCard component and the core ConfidencePanel component.
- **Outcome:** Clean component hierarchy

### Activity 7: CSS Design System
- **Time:** Mid session
- **AI Contribution:** Generated CSS with custom properties for colors, spacing, typography
- **Human Review:** Refined the palette to be inspired by South Asian textiles (deep wine, warm gold, soft ivory). Selected Playfair Display for display text and Inter for body — appropriate for a fashion marketplace. Added the confidence panel specific styles.
- **Outcome:** Cohesive design system in global.css

### Activity 8: ConfidencePanel Component (Core Feature)
- **Time:** Mid-late session
- **AI Contribution:** Generated initial component rendering availability data
- **Human Review & Changes:**
  - Restructured information hierarchy: size → delivery → price → returns (most actionable first)
  - Added "Ready to Purchase" vs "Review Before Purchasing" header states
  - Added conditional express delivery suggestion when not selected
  - Added discount expiry warning in price section
  - Made shipping display contextual (free shipping highlighted, otherwise shows cost)
- **Outcome:** The core UX deliverable of the project

### Activity 9: Product Detail Page Integration
- **Time:** Late session
- **AI Contribution:** Generated page layout with sections
- **Human Review:**
  - Added auto-selection of first available size on page load
  - Added useEffect to trigger availability check on any selection change
  - Added proper disabled states and messaging for Add to Cart button
  - Wired up express toggle with real-time recalculation
- **Outcome:** Complete product page with live confidence updates

### Activity 10: README Documentation
- **Time:** End of session
- **AI Contribution:** Generated README structure following assessment requirements
- **Human Review:** Reviewed and ensured all 9 required sections are present with substantive content. Verified the "AI corrected output" example is specific and genuine.
- **Outcome:** Comprehensive README meeting all assessment criteria

---

## Summary of AI Impact

| Aspect | AI Contribution | Human Contribution |
|--------|----------------|-------------------|
| Architecture | Initial scaffold | Final structure decisions |
| Data Model | Basic schema | Enriched with domain-specific fields |
| Business Logic | Boilerplate CRUD | Scoring algorithms, urgency tiers, date logic |
| UX Design | Component structure | Information hierarchy, confidence signals |
| Testing | Test framework setup | Edge case identification, assertion design |
| Documentation | Structure and drafts | Content accuracy, cultural context |

**Estimated AI contribution: ~50% of code volume, ~30% of design decisions.**
The core differentiating ideas (confidence panel concept, multi-factor similarity, stock urgency tiers, rich availability response) were human-directed with AI-assisted implementation.
