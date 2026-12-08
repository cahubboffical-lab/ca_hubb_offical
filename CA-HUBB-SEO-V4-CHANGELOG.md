# CA HUBB SEO V4 — targeted code changes and verification

Based on `CA-HUBB-COMPLETE-SEO-V3-RECHECKED-20261127(1).zip`.

## Changes made (SEO-only)

1. **News temporary outages:** `app/news/[id]/page.jsx` now distinguishes confirmed 404/410 from transient API failure. Only confirmed missing records receive `noindex`; temporary backend outages produce retryable server errors rather than a cached false `noindex`. The existing news UI component is untouched.
2. **News coverage:** Introduced `/news-sitemaps.xml` (sitemap index) and numbered `/news-sitemaps/1.xml`, `/news-sitemaps/2.xml`, etc. Each segment processes 50 API pagination pages with bounded concurrent requests, no arbitrary 5,000-page news ceiling. Laravel API availability and valid `last_page` remain dependencies.
3. **Catalog capacity:** Original `/sitemap.xml` remains available (first 10,000 URLs). `/catalog-sitemaps.xml` includes this original URL and additional 10,000-URL shards `/catalog-sitemaps/2.xml`, `/catalog-sitemaps/3.xml`, etc. `robots.txt` advertises catalog and news sitemap indices. This prevents the former 50,000-URL combined cap from silently omitting overflow URLs exposed by the existing catalog APIs.
4. **Currencies in structured data:** `seoPriceCurrency` now uses explicit listing currency or `NEXT_PUBLIC_CURRENCY_ISO_CODE`, and returns `null` when none exists; schema `Offer` is omitted when currency cannot be established. UI display and actual prices are untouched. Set a site currency in Hostinger only if confirmed.
5. **Blog structured-data dates:** Existing ISO timestamps with timezone or date-only strings are supported. A timezone-naive datetime is omitted from structured data unless an accurate `SEO_BACKEND_TIMEZONE_OFFSET` is configured, e.g. `+05:00` **only when confirmed** to be the backend's true timezone. No incorrect `Z` / UTC suffix is invented.
6. **Multilingual sitemap:** `hreflang` is off by default unless *both* translation targets are explicitly verified and opted in with `SEO_VERIFIED_LANGUAGES` (e.g. `en,ur`). Existing individual page canonical logic was left in place; validate language versions on the live site before opting in. Do not assume translating the `lang` query string alone creates translated content.

## Verification performed

- ZIP archive integrity and duplicate-path check.
- JavaScript/JSX parse checks on modified/new SEO files.
- Mock data tests: 115 News API pages correctly generate 3 News sitemap segments; 20,003 catalog URLs generate overflow shards; unknown listing currency no longer fabricates PKR; invalid segment returns HTTP 404.
- Byte-level comparison of source against V3. The only modified existing source files are SEO metadata, structured data, sitemap or robots files. Existing UI/authentication/search code files remain byte-for-byte identical.

## Deployment checks REQUIRED

- Actual Next.js production build (`npm.cmd install`, `npm.cmd run build`) in the Windows project with correct environment variables: **not run in the audit container** because dependencies are not included.
- Confirm Hostinger sets `NEXT_PUBLIC_WEB_URL=https://cahubb.com`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_END_POINT`, `NEXT_PUBLIC_SEO=true`, and the correct Firebase/Auth settings.
- After staging deployment inspect `/robots.txt`, `/sitemap.xml`, `/catalog-sitemaps.xml`, `/news-sitemaps.xml`, `/news-sitemaps/1.xml`, page canonicals, News HTTP 200/404/503 semantics and SEO fields.
- Check Search, Login, Registration, ad listing and News in desktop/mobile browser before production deployment.
- Validate blog backend timezone and every claimed English/Urdu page pair before enabling `SEO_VERIFIED_LANGUAGES=en,ur`.
- Submit the **two sitemap indexes** (catalog and news) to Google Search Console, and review indexing/coverage.

Not guaranteed: Google indexing and rankings, live Laravel API response shape for every page, live build compatibility, successful third-party hosting configuration. SEO V4 fixes the identified source-level issues and includes defensive behavior; it is not an end-to-end production certification.
