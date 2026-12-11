# CA HUBB Website — Codex Handover and Working Rules

**Date:** 10 December 2026  
**Status:** Approved property UI and shared Coming Soon page; further work only on explicit instruction.  
**Repository:** https://github.com/cahubboffical-lab/ca_hubb_offical.git  
**Baseline archive:** `CA-HUBB-Property-Coming-Soon-Complete.zip`

This handover is based on direct inspection of the baseline archive and the user's approved changes. It is not evidence that the local Windows project, remote Git branch or production deployment matches that archive. Verify the actual working directory before making edits.

## 1. Mandatory working rules

The user's latest explicit task defines the entire scope. Do not treat this handover, earlier ideas, pending work or potential improvements as authorization to implement them.

- **Do only what the user explicitly requests.** Do not add features, redesign unrelated sections, optimize, refactor, rename, remove, reorganize, reformat, clean up or fix unrelated code on your own.
- Before editing, inspect the relevant files, identify the smallest necessary change and state the intended scope. Read-only inspection and necessary non-destructive validation of the requested change are allowed. Do not modify files during an audit, discussion or design-preview request.
- If an instruction is unclear, essential data is missing, or there are materially different implementation choices, ask the user. Do not make independent assumptions about requirements, business logic, UI, text, routes, API contracts or data. Leave uncertain parts unchanged.
- For new or revised UI designs, first show a visual preview of the affected section and wait for explicit approval before implementing. Preserve the approved layout, sizes, colours and typography. A request for a preview is not a request to edit code. Approval covers only the preview and explicitly requested additions, not the entire site.
- If a necessary change extends outside the requested scope, explain the dependency and obtain approval first. Report unrelated bugs, security concerns and improvement opportunities separately; do not fix them without authorization.
- Prefer minimal, localized edits to existing components. Do not rewrite complete files or duplicate components when a small change is sufficient. Follow existing project conventions and accessibility behavior.
- Preserve existing functionality, data, routes, styling, user changes and integrations outside the task. Do not undo another developer's work. Never reset, clean or overwrite the working tree to make a task easier.
- Do not install, remove or upgrade dependencies, change lockfiles, alter build/deployment settings or introduce new external services without explicit approval. Necessary ordinary local checks may be run using the existing dependencies; report unavailable checks instead of altering configuration.
- Do not change `.env`, `.env.local`, credentials, Firebase configuration or rules, API endpoints, database schema, backend permissions, hosting, DNS or Vercel settings without explicit authorization. Do not expose secrets, send them elsewhere or commit them. Never invent API endpoints, listings, prices, statistics, bookings or successful integrations.
- No Git commit, branch switch, merge, push, pull, reset, force-push, deployment or publishing unless explicitly requested for that operation. Read-only Git inspection is allowed. Never push to `main` unless the user explicitly authorizes it. Do not reclone or overwrite the user's current project.
- Test only the requested change and relevant regressions. Report exactly which checks actually ran, their results and any blockers. Do not claim a full build, live API connection or browser test without evidence. If a test failure is unrelated to the task, report it and leave it unchanged.
- At completion, report changed files, requested changes made, verification results, limitations and any proposed but unimplemented work. Stop after completing the approved task. Do not begin another task automatically.

## 2. Local workspace and run instructions

Known Windows working folder (confirm this is the folder actually open in Codex):

```powershell
cd "$HOME\Downloads\CA-HUBB-COMPLETE-20261210-112636"
Get-Location
Test-Path .\package.json
```

A separate Git clone previously existed at `$HOME\Downloads\ca_hubb_offical`. Do not confuse it with the newer ZIP-based project. The latest archive has no `.git` directory and no environment file. Do not initialize Git or replace the active workspace just because the archive is not a Git clone. If the local folder differs from the archive, inspect and reconcile only with user approval.

If dependencies are already installed, do not reinstall them unnecessarily. For a fresh setup, use `npm.cmd ci` with the supplied lockfile (ask before changing dependencies or performing setup if not requested).

```powershell
npm.cmd run dev -- --port 3001
```

Local website: http://localhost:3001  
Property page: http://localhost:3001/property  
Shared placeholder: http://localhost:3001/property/coming-soon

Do not change the port or terminate other processes without permission. Use `npm.cmd run build` for production build validation when appropriate. The package has a custom production start script (`NODE_ENV=production NODE_PORT=8004 node server.js`); do not confuse it with local development on 3001 or modify it without a separate request.

## 3. Verified technical baseline

| Item | Baseline archive |
|---|---|
| Framework | Next.js App Router, JavaScript/JSX; lockfile Next.js 15.5.10 |
| React | 19.2.4 in lockfile |
| Styling | Tailwind CSS 3.4.19 in lockfile, global stylesheet and CSS modules |
| Firebase SDK | 11.10.0 in lockfile; existing integration only |
| State | Redux Toolkit / React Redux |
| Dropdowns | Existing `@radix-ui/react-select` dependency |
| Icons | `lucide-react`, plus custom inline SVGs for property services |
| Maps | Existing Google Maps and Leaflet dependencies |
| API client | Axios; `api/AxiosInterceptors.jsx` and `utils/api.js` |
| Package manager | npm; `package.json` and `package-lock.json` present |

The Axios base URL combines `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_END_POINT`. Preserve the user's existing environment configuration; the baseline archive does not include it. The frontend uses its own CA HUBB backend, not PlotVisitor's database. The current backend technology, live credentials, permissions and production settings were not independently verified.

## 4. Approved UI and behavior — preserve as-is

### Brand and property hero

- Final brand gold: `#ECAE40` (RGB 236, 174, 64); supersedes `#E8BD54` and older gold choices. Shared CSS variable `--ca-brand-gold` is defined in `app/globals.css`.
- Navy primary colour (hero `#09243e`), white surfaces, minimal styling. Do not recolour genuine success/error/status indicators or change the logo without approval.
- Property banner is centered in the same shared container as Motors, not full viewport width. Desktop minimum height 350px; 23px rounded corners; heading maximum 44px; responsive adjustments for mobile.
- Existing background `public/ca-hubb-landing-hero/property-golden.webp`, with black gradient overlay (top 49% opacity, middle 30%, bottom 27% on desktop).
- Heading: “Find Your Ideal Property” (white text, gold Property). Supporting text: “Buy, Rent & Sell Homes, Plots and Commercial Spaces in Pakistan.”
- Do not restore the removed CA HUBB PROPERTY eyebrow, decorative lines, separate trust strip, promotional CTAs or unavailable area-size filter.
- Compact Buy/Rent pill toggle (maximum 260px). Desktop single-row filter bar: property type, location, price (PKR), microphone and Search. 44px control minimum height. Responsive wrapping/stacking on smaller screens.
- Navy selected purpose and Search button; gold hover/focus accents. Do not make every control gold.
- Categories loaded from the CA HUBB API for the selected sale/rent purpose. Location modal stays on the property page; voice search uses the browser's SpeechRecognition API where supported; existing `searchPath` builds the results route.
- Price and type filters use styled Radix menus, with adequate spacing, rounded corners, gold highlights, keyboard interaction and portal rendering to avoid clipping. Do not replace them with browser-native dropdowns.
- Duplicate displayed category labels are normalized to one representative slug; Flats and Apartments are separate. Distinct category icons. Do not rename/delete backend categories or invent a multi-category API. Representative-slug selection may omit listings attached to duplicate backend slugs; this is a known limitation, not an approved change request.

### Navigation

- Retain existing CA HUBB logo, Motors/Property shortcuts, login/register and Add Listing controls.
- In the property section show **Buy | Rent | Commercial | Blogs**, instead of the generic marketplace category row. Buy/Rent have hover menus using the existing backend category children and category-specific icons; retain keyboard/touch access.
- The navigation is inspired by PlotVisitor, not a copy of OLX. Do not claim an exact match to PlotVisitor's hover menu. Commercial currently links to `/ads/offices`; Blogs to `/blogs?tag=property`. Live filtering and blog content require verification.
- Outside the property section retain the existing general navigation and Motors/homepage designs.

### Property services section

Heading: **Explore CA Hubb Services**. Motors-inspired layout with a pale blue-gray rounded panel, white smaller cards and one featured navy card. Minimal flat SVG icons positioned lower/right, no decorative lines.

| Placement | Card | Content |
|---|---|---|
| Large left feature | Short Stay | Heading, “Find your perfect short stay”, gold Explore Stays button and bed/house/key icon |
| Upper right | Construction Cost | Heading and small icon only |
| Lower right | Home Loan | Heading and small icon only |
| Bottom row 1 | Area Guide | Heading and small icon only |
| Bottom row 2 | Plot Finder | Heading and small icon only |
| Bottom row 3 | Property Trends | Heading and small icon only |
| Bottom row 4 | Smart Property Search | Heading and small icon only |

Desktop two-column upper layout with four bottom cards; responsive layout on mobile. Keep all seven cards clickable, but they are intentionally placeholders for now.

### Latest approved functionality: ONE Coming Soon page

The user explicitly retired all seven separate service implementations. **Do not rebuild them or reactivate any calculator, rental search, booking flow or other tool unless instructed.** All seven cards link to `/property/coming-soon`.

The single Coming Soon page uses existing Layout, navy/gold styling, a decorative house/clock icon, “Coming Soon” heading, short explanatory copy, and Back to Property link to `/property`. It is marked `robots: { index: false, follow: true }`.

Former URLs handled by `app/property/[tool]/page.jsx` as compatibility redirects (not separate tool UIs):

- `/property/short-stay`
- `/property/construction-cost`
- `/property/home-loan`
- `/property/area-guide`
- `/property/plot-finder`
- `/property/property-trends`
- `/property/smart-property-search`

All redirect to the shared page. Unknown tool slugs call `notFound()`. Preserve this behavior unless asked to change it. Earlier files `PropertyToolPage.jsx`, `PropertyToolPage.module.css` and `lib/property-tools.mjs` are retired from the baseline archive; do not restore them. If the user's working tree still has them, do not delete them automatically.

### Map colour

The user approved changing previous yellow accents and green map action buttons to `#ECAE40`. Preserve the current gold Show on Map/Save action styling and dark readable text. Leave location handling, map provider settings and other status colours alone.

## 5. Source file map

Paths are relative to project root. Inspect actual code before editing.

| File | Purpose |
|---|---|
| `app/property/page.jsx` | Property landing route using shared Layout and MarketplaceLanding |
| `components/PagesComponent/Home/MarketplaceLanding.jsx` | Property categories, services, shared landing composition; Motors branch also uses it |
| `components/PagesComponent/Home/SignatureHero.jsx` | Shared hero; delegates property mode to PropertyHero |
| `components/PagesComponent/Home/PropertyHero.jsx` | Property search state, API categories, voice search, location modal and route construction |
| `components/PagesComponent/Home/PropertyHero.module.css` | Approved compact hero, overlay, search layout and menu styling |
| `components/PagesComponent/Home/PropertyFilterSelect.jsx` | Styled Radix select |
| `components/PagesComponent/Home/propertyCategoryPresentation.js` | Display label normalization, category deduplication and preferred slug choice |
| `components/PagesComponent/Home/PropertyCategoryIcon.jsx` | Category-specific icons |
| `components/PagesComponent/Home/HomeHeader.jsx` | Shared header and conditional property navigation |
| `components/PagesComponent/Home/PropertyNavigation.jsx` | Property route detection, category menus and links |
| `components/PagesComponent/Home/PropertyNavigation.module.css` | Property navigation styling |
| `components/PagesComponent/Home/PropertyServices.jsx` | Seven service cards, decorative SVG artwork and shared placeholder links |
| `components/PagesComponent/Home/PropertyServices.module.css` | Services layout and icon positioning |
| `app/property/coming-soon/page.jsx` | Single placeholder page |
| `app/property/coming-soon/ComingSoon.module.css` | Placeholder styling |
| `app/property/[tool]/page.jsx` | Former tool redirects |
| `app/globals.css` | Shared theme and legacy global styles (do not clean up on your own) |
| `components/Location/LocationModal.jsx` | Existing location selector and stayOnPage behavior |
| `components/Location/GetLocationWithMap.jsx`, `Map.jsx`, `MapLocation.jsx` | Existing location/map components; inspect relevant one for a map task |
| `lib/seo-search-url.js` | Existing search URL helper |
| `utils/api.js`, `api/AxiosInterceptors.jsx` | Existing API contracts and base URL |
| `utils/Firebase.js`, `public/firebase-messaging-sw.js` | Existing Firebase client/messaging |
| `PROPERTY-SERVICES-BACKEND.md` | Historical planning reference, not active implementation |

## 6. Backend work — information only, not authorized tasks

PlotVisitor (https://plotvisitor.com) is a functional reference only if the user asks to use it again. Do not copy its branding, content or data. Do not access its backend or infer that its implementation matches CA HUBB.

If the user later asks to activate a property tool, inspect the actual CA HUBB backend and agree on its data contract before integration.

| Service | Requirements for a future implementation |
|---|---|
| Short Stay | Dedicated stay listings, host/guest roles, nightly pricing, capacity, availability, booking/status/concurrency, cancellation, moderation, optional payments/refunds and permissions. Generic rental adverts are not verified bookable stays. |
| Construction Cost | Browser calculations possible without backend; live city-specific material/labour rates and saved estimates need verified data and optional storage. |
| Home Loan | Browser amortization calculation possible; real lender offers, eligibility or saved plans need verified integrations. |
| Area Guide | Structured city/society/block data, verified amenities, coordinates, boundaries and map provider configuration. |
| Plot Finder | Structured plot size and units, city/society/block and category filters, verified backend custom fields. |
| Property Trends | Dated historical asking-price snapshots, normalized units, separate sale/rent series, aggregation and sample thresholds. Do not fabricate historic growth. |
| Smart Property Search | Existing listing API can support basic filters; exact structured fields and multi-category search require contract verification. |

Historical `PROPERTY-SERVICES-BACKEND.md` describes retired implementations. Its opening status note supersedes the historical 'Current implementation' and 'Seven new routes' wording. Do not treat those descriptions as features currently active in this project.

## 7. Verification and limitations

For this handover, the latest archive's ZIP integrity, package/lockfile versions, relevant source files, seven shared link destinations and former route definitions were inspected. The archive is not a confirmed copy of the user's currently running workspace. No full build, browser session, live API calls or deployment were performed for this handover.

Before making an authorized change, inspect local `git status --short --branch` if the folder is a Git repository. Preserve local uncommitted work. After an approved change, review the scoped diff; run appropriate existing checks; and test relevant desktop/mobile behavior, navigation and error states where possible. Never claim tests that were not performed.

The separate Git clone previously contained a tracked `.env`, a commented Vercel URL and a harmless `.vercel` ignore entry. It had no direct Vercel dependencies in the user's reported output. This is historical information, not proof of current Git or Vercel status. Do not change environment files, Vercel, hosting or production infrastructure in response to this handover.

## 8. First Codex session

Read this handover and any existing project instructions. Confirm the actual project folder and identify the current state using read-only inspection. State any differences between the local project and this baseline. **Do not edit, install, deploy or start implementing anything during onboarding. Wait for the user's next explicit task.**

For every task, use this sequence: understand request → inspect relevant code → define scope → obtain approval where required → make minimal approved edits → verify → report → stop.
