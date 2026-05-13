# Plan: Whitney Collection Explorer — Next.js 15 App Router

**TL;DR:** Migrate the `whitney-v4.html` prototype into a production-quality Next.js 15 App Router project. The existing TypeScript scaffold (`types.ts`, `searchClients.ts`, `whitneyAdapter.ts`, `algoliaAdaptor.ts`) migrates directly with one targeted change. The architectural centerpiece is a Route Handler search proxy — browser calls `/api/search`, server calls Whitney — enabling Next.js fetch caching, backend swaps, and server-side `processingTimeMs` measurement. Deployed to Vercel.

---

## Tech Stack

| Layer        | Choice                             | Reason                                                                  |
| ------------ | ---------------------------------- | ----------------------------------------------------------------------- |
| Framework    | Next.js 15 App Router              | Deep existing experience; Route Handlers give the proxy layer           |
| Language     | TypeScript                         | `types.ts` contract already written                                     |
| Styling      | Tailwind CSS (core utilities only) | No component library — design is too specific                           |
| Filter state | Zustand                            | Lives outside React tree; needed for URL sync + cross-component access  |
| URL sync     | nuqs                               | Native App Router support, minimal boilerplate — senior Next.js pattern |
| E2E tests    | Playwright                         | Already in Michael's stack                                              |
| Unit tests   | Vitest + React Testing Library     | Tests `searchClient.search()` in isolation                              |
| Deployment   | Vercel                             | Zero config, real perf metrics linkable from README                     |

**Excluded:** Redux, React Query, shadcn, Radix, any component library, metAdapter (Met federation not carried forward — single source keeps the swap story clean).

---

## Phase 1 — Scaffold

- [ ] `npx create-next-app@latest whitney-collection --typescript --tailwind --app --no-src-dir`
- [ ] Add deps: `zustand`, `nuqs`, `vitest`, `@vitest/ui`, `@testing-library/react`, `@playwright/test`
- [ ] Add `vitest.config.ts` and `playwright.config.ts`
- [ ] Configure `next.config.ts` — `WHITNEY_API_BASE` env var; `images.remotePatterns` for `whitney.org`

## Phase 2 — Migrate Scaffold Files _(parallel with Phase 1)_

- [ ] `types.ts` → `lib/search/types.ts` — no changes needed; already the contract
- [ ] `whitneyAdapter.ts` → `lib/search/adapters/whitneyAdapter.ts` — replace the module-level `Map` cache and `cacheKey()` helper with `fetch(..., { next: { revalidate: 60 } })`; all other logic unchanged
- [ ] `algoliaAdaptor.ts` → `lib/search/adapters/algoliaAdapter.ts` — rename only (fix typo); no logic changes
- [ ] `searchClients.ts` → `lib/search/searchClient.ts` — remove `AbortController` (moves to Route Handler boundary); keep the single adapter import line as the swap seam

## Phase 3 — Route Handler (Search Proxy)

- [ ] `app/api/search/route.ts`
  - Parse `q`, `filter`, `tab`, `sort`, `page` from `searchParams`
  - Call `searchClient.search()` server-side
  - Return `NextResponse.json(result)` with `Cache-Control: s-maxage=60, stale-while-revalidate=300`
  - Stamp `processingTimeMs` here — not in the client-side hook
  - This is the seam: swap `whitneyAdapter` → `algoliaAdapter` in one import line, zero frontend changes

## Phase 4 — Zustand Store + nuqs URL Sync

- [ ] `store/searchStore.ts` — holds `{ q, filterKey, filterVal, sort, page, tab }`
- [ ] `hooks/useUrlSync.ts` — nuqs `useQueryStates` bound bidirectionally to the Zustand store; syncs on mount and on store change
- [ ] `hooks/useSearch.ts` — fetches `/api/search`, reads params from store, writes results back; owns loading/error state (not the store)

## Phase 5 — App Router Pages

- [ ] `app/layout.tsx` — Inter + Bebas Neue font loading, global CSS, Nav
- [ ] `app/page.tsx` — redirect to `/works`
- [ ] `app/[tab]/page.tsx` — dynamic route for `works | artists | exhibitions`; renders `FilterBar` + `Grid` + `Pagination`
- [ ] `app/globals.css` — New Museum palette variables from v4.html (`#4a2fd0` bg, `#7df0ff` cyan)

## Phase 6 — Components

- [ ] `components/layout/Nav.tsx` — tab links, search input, `⌘K` button stub
- [ ] `components/layout/FilterBar.tsx` — reads facets from store; pills with `aria-pressed`, `role="group"`
- [ ] `components/collection/Grid.tsx` — 3/2/list view modes; toggle persisted in `localStorage`
- [ ] `components/collection/Card.tsx` — artwork/artist/exhibition card; SVG monogram fallback on image error
- [ ] `components/collection/Skeleton.tsx` — shimmer placeholders during load
- [ ] `components/collection/Pagination.tsx`
- [ ] `components/ui/ErrorBanner.tsx` — full failure + retry; slow-network warn banner (3s)
- [ ] `components/ui/PerformanceBadge.tsx` — shows `processingTimeMs` from last result

## Phase 7 — Tests

- [ ] `tests/unit/searchClient.test.ts` (Vitest) — mock fetch, assert `SearchResult` shape, assert adapter swap compiles clean
- [ ] `tests/unit/url.test.ts` (Vitest) — nuqs roundtrip: set params → read params → assert equality
- [ ] `tests/e2e/search.spec.ts` (Playwright) — filter → URL updates → results update
- [ ] `tests/e2e/accessibility.spec.ts` (Playwright + axe-core) — no violations on load, on filter, on modal open

## Phase 8 — README + Deploy

- [ ] README: architecture decision rationale for the Route Handler proxy, Vercel deploy badge, live link
- [ ] `vercel deploy` — confirm `WHITNEY_API_BASE` env var set in Vercel dashboard

---

## Relevant Files (migrate from workspace)

- [types.ts](types.ts) — no changes; already the contract
- [searchClients.ts](searchClients.ts) → `lib/search/searchClient.ts` — remove AbortController
- [whitneyAdapter.ts](whitneyAdapter.ts) → `lib/search/adapters/whitneyAdapter.ts` — swap Map cache for fetch revalidate
- [algoliaAdaptor.ts](algoliaAdaptor.ts) → `lib/search/adapters/algoliaAdapter.ts` — rename only (fix typo)
- [structure.md](structure.md) — reference for final directory layout
- [whitney-v4.html](whitney-v4.html) — reference for palette, card layout, filter pill patterns

---

## Verification

1. `pnpm dev` → `localhost:3000` redirects to `/works`, artworks load
2. Type in search → debounced fetch hits `/api/search`, URL updates via nuqs, results update
3. Click classification pill → URL gains `filter=` param, results filter, pill shows `aria-pressed="true"`
4. DevTools → Network → confirm browser calls `/api/search`, never `whitney.org` directly
5. DevTools → Response headers → confirm `Cache-Control: s-maxage=60, stale-while-revalidate=300`
6. Swap import in `searchClient.ts` to `algoliaAdapter` → throws stub error, no TS errors
7. `pnpm vitest` → unit tests pass
8. `pnpm playwright test` → E2E suite passes
9. Vercel preview → Performance tab shows real TTFB metrics; Lighthouse a11y ≥ 90

---

## Decisions

- **`whitneyAdapter` included** — fetch logic and response normalization migrate cleanly; only the module-level `Map` cache is replaced with Next.js fetch revalidation (Map is ephemeral on Vercel serverless)
- **`metAdapter` excluded** — Met federation not carried forward; single source keeps architecture clean and the adapter swap story unambiguous
- **`AbortController` moves to the browser→Route Handler boundary** — browser cancels the fetch to `/api/search`; server handles whitney.org calls without abort complexity
- **nuqs over hand-rolled `URLSearchParams`** — the senior Next.js pattern, nearly zero boilerplate
- **Zustand scoped to filter state only** — server state (results, loading, error) lives in `useSearch` hook, not the store
