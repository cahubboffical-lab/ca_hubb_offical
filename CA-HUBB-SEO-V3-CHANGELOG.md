# CA HUBB SEO V3 — 27 November 2026

## What changed (SEO scope only)
- `app/sitemap.js`: News sitemap no longer stops at 10 pages; fetches published pages in batches of 5, deduplicates IDs, stops on empty results, with safety bounds of 5,000 pages and 45,000 News URLs. This is not a replacement for partitioned sitemaps on sites that exceed XML sitemap limits.
- `app/news/[id]/page.jsx`: missing/unavailable articles return `noindex,nofollow` metadata; valid articles pass the server-fetched content to the existing article UI, enabling initial HTML server rendering without altering the visible article design.
- `app/news/[id]/NewsDetailClient.jsx`: consumes the server's initial article for initial HTML and avoids a redundant first fetch; existing page layout, buttons, links and subsequent client fetches are retained.
- `lib/seo-product-currency.js`: supports more per-listing ISO currency fields; site setting `NEXT_PUBLIC_CURRENCY_ISO_CODE` and PKR fallback remain. Currency IDs alone cannot identify ISO currency accurately. Verify currency data in backend and set the correct site currency.

## Production settings to verify
`NEXT_PUBLIC_WEB_URL=https://cahubb.com`
`NEXT_PUBLIC_SEO=true`
`NEXT_PUBLIC_API_URL=https://admin.cahubb.com/`
`NEXT_PUBLIC_END_POINT=api/`
`NEXT_PUBLIC_CURRENCY_ISO_CODE=PKR` **only if the marketplace default is PKR**.

## Not independently verified here
- Production Next.js build, since npm dependencies aren't installed in this execution environment.
- Browser regression tests: Login, Registration, Search, Listings, News navigation.
- Actual Laravel News API payload and its full pagination count.
- Google Search Console indexation, Core Web Vitals and sitemap crawl.

## Publishing checklist
1. Install dependencies and run `npm.cmd run build` in Windows/VS Code.
2. Check News source HTML includes article title/body without client JavaScript execution.
3. Check missing News ID has a robots `noindex` tag.
4. Check search query and filtered Ads pages are `noindex`; category-only Ads remain indexable.
5. Check `/sitemap.xml` includes News records after page 10 when present; check `/robots.txt`.
6. Test Search, Login, Registration and Listings end-to-end before deploying.

Only these four pre-existing SEO-relevant files and this new documentation file were touched compared with the SEO V2 ZIP.
