// lib/search/adapters/whitneyAdapter.ts
// Concrete implementation of SearchAdapter for Whitney's REST API.
// This is the ONLY file that knows about whitney.org.
// Swap this for algoliaAdapter.ts without touching any other file.

import type {
  SearchAdapter,
  SearchParams,
  SearchResult,
  FacetCount,
} from "../types";

const BASE = "https://whitney.org/api";

// Client-side cache — keyed by serialised params.
// On the server (Route Handler), this lives for the request lifetime.
// In the browser, it persists for the session.
const cache = new Map<string, SearchResult>();

function cacheKey(params: SearchParams): string {
  return JSON.stringify({
    ep: params.endpoint,
    q: params.q,
    fk: params.filterKey,
    fv: params.filterVal,
    s: params.sort,
    p: params.page,
  });
}

// Build client-side facets from the loaded page of hits.
// A real search backend (Algolia / Elastic) returns these pre-computed.
// Keeping this logic here — not in UI code — makes the swap clean.
function buildFacets(
  hits: any[],
  endpoint: string,
): Record<string, FacetCount[]> {
  if (endpoint !== "artworks") return {};

  const counts: Record<string, number> = {};
  hits.forEach((h) => {
    const v = (h.attributes || h).classification as string | undefined;
    if (v) counts[v] = (counts[v] ?? 0) + 1;
  });

  return {
    classification: Object.entries(counts)
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
  };
}

export const whitneyAdapter: SearchAdapter = {
  async search(params) {
    const key = cacheKey(params);
    if (cache.has(key)) return cache.get(key)!;

    const url = new URL(`${BASE}/${params.endpoint}`);
    if (params.q) url.searchParams.set("q[title_cont_all]", params.q);
    if (params.sort) url.searchParams.set("q[s]", params.sort);
    if (params.filterKey && params.filterVal)
      url.searchParams.set(`q[${params.filterKey}_cont]`, params.filterVal);
    if (params.page > 1) url.searchParams.set("page", String(params.page));

    const res = await fetch(url.toString(), {
      signal: params.signal,
      // Route Handler sets Cache-Control; browser fetch uses this
      next: { revalidate: 60 },
    } as RequestInit);

    if (!res.ok) throw new Error(`Whitney API ${res.status}`);

    const json = await res.json();
    const hits: any[] = json.data ?? [];
    const meta = json.meta ?? {};

    const result: SearchResult = {
      hits,
      totalHits: meta.total_count ?? hits.length,
      page: meta.current_page ?? params.page,
      totalPages: meta.total_pages ?? 1,
      facets: buildFacets(hits, params.endpoint),
      processingTimeMs: 0, // stamped by searchClient wrapper
      partial: false,
    };

    cache.set(key, result);
    return result;
  },
};
