> **Status:** Planning reference only. All seven property service cards now link to a shared Coming Soon page. The earlier tool implementations have been retired.

# CA HUBB property services — integration notes

Base: CA-HUBB-Property-Services-Complete.zip. Existing header, property hero, services layout, theme and API configuration are preserved. Seven new routes are accessible via the property service cards. No dependencies added, no server database writes, no Firebase rules or environment changes.

## Current implementation
- `/property/short-stay`: searches existing public rental listings by keyword, city, type and advertised price. This is not a booking system; no dates, guest capacity, nightly rates or verified-stay claims are inferred.
- `/property/construction-cost`: local calculation from covered areas, rates supplied by the user, scope, additional cost and contingency. No live construction rates or detailed quantity BOQ. CSV export.
- `/property/home-loan`: local fixed-rate reducing balance calculation with down payment, tenure, annual interest rate, optional income ratio, annual remaining balance and CSV. No actual bank offers or eligibility determination.
- `/property/area-guide`: groups loaded public listings by available city and area text, with links to listing search; no verified neighbourhood facts, amenities or polygons.
- `/property/plot-finder`: loads plot category slugs from selected purpose's backend children, filters by city/price and free-text location/size keywords. Exact plot-size and society/block filters require structured fields.
- `/property/property-trends`: current advertised asking-price sample from user-selected city and category. Median/min/max/mean withheld until five positive prices. No historic chart or fabricated market growth. Results are not representative valuations. Manual pagination.
- `/property/smart-property-search`: category/purpose/city/keyword/price filters, listing links, manual pagination. Map links only for API records with valid coordinates, not an embedded multi-pin map.

## Existing API contract used
Uses `getParentCategoriesApi.getPaymentCategories({slug,tree:0})`, `categoryApi.getCategory({category_id,page})`, and `allItemApi.getItems({category_slug,page,limit,city,search,max_price})` from `utils/api.js`. Existing axios base URL is configured by NEXT_PUBLIC_API_URL and NEXT_PUBLIC_END_POINT. Existing environment file is not included in supplied ZIP and must be retained locally. Live data, API permissions, pagination, category hierarchy, currency and location fields must be tested against the deployed backend; source-level integration is not proof of live connectivity. Only public listing read operations are added.

## Backend work for full features
1. Short Stay: dedicated stay listing type, host roles, property attributes, photos, nightly price/currency, availability calendar, guest capacity, booking request/status and concurrency protection, cancellation policy, moderation, optional payment/refund integration and access controls. Confirm schema with current backend developer; do not repurpose generic monthly rental prices as nightly prices.
2. Area Guide: curated city/society/block IDs, boundaries, coordinates, amenities, source and last verified date. Map provider configuration and licensing for an embedded map.
3. Plot Finder and Smart Property Search: indexed structured size/unit, property type, bedrooms, city/society/block IDs; verify existing category custom field IDs and unit normalization before exact filtering. Support multi-category search if necessary.
4. Property Trends: approved/public listing eligibility, PKR currency and comparable units, deduplicated historical asking-price snapshots with dates, aggregation and sample thresholds; distinct sale/rent series. Schedule collection server-side with suitable retention and indexes; avoid one read per listing on every page view.
5. Calculators: no backend needed for local calculations. Optional versioned city-specific construction rate tables, verified lender offers and authenticated saved estimates require data feeds and permissions.

## Validation
Source parser checks for new/changed JS/JSX; CSS parse; unit assertions for calculator, median threshold, area grouping and route count. No dependency install, full Next build, browser or live API testing was performed in this environment. Test `npm.cmd run dev -- --port 3001` and `npm.cmd run build` locally after preserving the existing `.env` or `.env.local`. Test all seven links, no-results/error states, API results, mobile layouts, CSV exports, and listing detail navigation before deployment.

## Reference
Public PlotVisitor pages: /stays, /tools/construction-cost, /tools/home-loan, /tools/area-guide, /tools/plot-finder, /tools/property-index, /tools/property-explorer. Functional reference only; CA HUBB uses its own components and backend, not PlotVisitor data.
