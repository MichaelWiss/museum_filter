# Whitney Collection Explorer — Project Structure

```
whitney-collection/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                        # Root → redirects to /works
│   ├── globals.css
│   │
│   ├── [tab]/                          # "works" | "artists" | "exhibitions"
│   │   └── page.tsx                    # Main collection page
│   │
│   └── api/
│       └── search/
│           └── route.ts                # Route Handler — search proxy
│
├── lib/
│   ├── search/
│   │   ├── types.ts                    # SearchParams, SearchResult, SearchAdapter
│   │   ├── searchClient.ts             # Thin client wrapper (adapter is swappable)
│   │   └── adapters/
│   │       ├── whitneyAdapter.ts       # Whitney REST API adapter
│   │       └── algoliaAdapter.ts       # (stubbed) — shows swap-in path
│   │
│   └── utils/
│       └── url.ts                      # URL sync helpers
│
├── components/
│   ├── layout/
│   │   ├── Nav.tsx
│   │   ├── Masthead.tsx
│   │   ├── FilterBar.tsx
│   │   └── Footer.tsx
│   │
│   ├── collection/
│   │   ├── Grid.tsx                    # Applies view mode classes
│   │   ├── Card.tsx                    # Artwork / Artist / Exhibition card
│   │   ├── Skeleton.tsx
│   │   ├── Pagination.tsx
│   │   └── ActiveChips.tsx             # Active filter chips
│   │
│   ├── modal/
│   │   └── DetailModal.tsx
│   │
│   └── ui/
│       ├── ErrorBanner.tsx
│       └── PerformanceBadge.tsx
│
├── hooks/
│   ├── useSearch.ts                    # Core search hook — owns all state
│   └── useUrlSync.ts                   # nuqs URL state sync
│
├── store/
│   └── searchStore.ts                  # Zustand store for filter state
│
├── tests/
│   ├── e2e/
│   │   ├── search.spec.ts              # Playwright — filter → URL → results
│   │   └── accessibility.spec.ts       # Playwright — axe-core a11y
│   └── unit/
│       ├── searchClient.test.ts        # Vitest — adapter interface contract
│       └── url.test.ts                 # Vitest — URL sync roundtrip
│
├── public/
├── .env.local
├── next.config.ts
├── tailwind.config.ts
├── playwright.config.ts
└── vitest.config.ts
```
