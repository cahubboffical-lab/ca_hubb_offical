# CA HUBB SEO Update V2 — Source Audit & Verification (27 Nov 2026)

## Scope
Source: `CA-HUBB-COMPLETE-SEO-READY-20261127(1).zip`. No changes to design, CSS, images, existing search/login/registration/listings logic, Firebase, APIs, commerce pricing, Redux or dependencies. All changes are limited to SEO metadata, JSON-LD structured data, sitemap and SEO documentation.

## Resolved
1. **Schema currency** — Removed all hardcoded `priceCurrency: "USD"` from homepage, results, individual ad, and seller schemas. Server-only `lib/seo-product-currency.js` selects `item.currency.iso_code`, other supported item ISO fields, then optional `NEXT_PUBLIC_CURRENCY_ISO_CODE`, then `PKR` for Pakistan. This affects JSON-LD only; it does **not** alter any listing or payment price. If the marketplace supports multiple currencies via IDs alone, ensure API response includes the ISO code or set an accurate site-level default; otherwise those cases need backend data validation.
2. **Individual News metadata** — `app/news/[id]/page.jsx` is now a server wrapper with `generateMetadata`, reads the existing `news?news_id=...` API using the current article language, sets article title, text description, canonical URL and Open Graph/Twitter sharing metadata. All former news UI code was copied unchanged to `NewsDetailClient.jsx` to preserve client-side functionality. No `| CA HUBB` suffix is added to actual article titles.
3. **Faceted search** — The `/ads` results route adds `robots: noindex,follow` for text searches, sorting, city/price and other filters, while preserving indexable unfiltered `/ads` and category-only `/ads?category=...` pages. All filtered results have canonical URL pointing to the corresponding base category (or `/ads` without a category). Applies even if the SEO settings API fails. Does not change search navigation, API filters or displayed results.
4. **Sitemap follow-through** — Excludes `featured_section` filter combinations now marked `noindex`; includes public individual News URLs from the existing paginated News API, capped at 10 pages to bound sitemap fetch time; excludes missing IDs/slugs and retains public static/category/item/blog/seller entries.
5. **Additional SEO audit** — Added canonical metadata to homepage, individual public listing and blog articles, and news index. Existing CMS-provided titles and descriptions are preserved. Seller JSON-LD now passes the correct `data` prop to the existing `StructuredData` component and omits invalid empty price offers.

## Verification performed
- Syntax parsing passed for all 10 core new/changed JS/JSX modules with TypeScript's JavaScript/JSX parser; no syntax errors.
- Functional isolated tests passed: PKR fallback and per-item currency, filtered noindex and clean category canonical, category indexability, article metadata, XML sitemap inclusion of news/category and exclusion of featured filter URLs.
- ZIP integrity, required file presence, checksums and source-only changes checked when packaged.

## Deployment settings
In Hostinger Next.js project, verify:

```
NEXT_PUBLIC_WEB_URL=https://cahubb.com
NEXT_PUBLIC_SEO=true
NEXT_PUBLIC_CURRENCY_ISO_CODE=PKR
NEXT_PUBLIC_API_URL=https://admin.cahubb.com/
NEXT_PUBLIC_END_POINT=api/
```

Do not replace existing working API variables blindly. `NEXT_PUBLIC_CURRENCY_ISO_CODE=PKR` is appropriate only if all listings without a per-item ISO field are priced in Pakistani rupees. Business prices and currency IDs should be checked in Laravel before deploying. Keep existing Firebase/other credentials secure; never include `.env` secrets in shared ZIP.

## Post-deployment checks (still required)
- Production `npm run build`, due to dependencies not installed in this review environment; test working UI on `localhost:3003` and live deployment.
- Test login, registration, search, ad posting, news navigation and listing details, and verify `/sitemap.xml` and `/robots.txt` on live domain.
- Inspect actual rendered canonical/robots tags for free-text search, sort/price filters, and category URLs; check individual news metadata with page source or Rich Results Test.
- Check Google Search Console indexing and sitemap after deployment; third-party SEO tools and real indexing statuses require the live property.
- News sitemap only fetches up to 10 API pages; if the published news archive exceeds the cap, implement scalable paginated sitemap partitioning in a later SEO-only change.
- Google does not guarantee indexing/ranking. `robots.txt` alone does not provide privacy or access control.
