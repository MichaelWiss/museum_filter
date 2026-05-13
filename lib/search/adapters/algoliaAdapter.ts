// lib/search/adapters/algoliaAdapter.ts
// Drop-in replacement for whitneyAdapter.
// To use: change the one import line in searchClient.ts.
// Zero other changes required.
//
// Stubbed — wire up @algolia/client-search when ready.

import type { SearchAdapter, SearchParams, SearchResult } from "../types";

export const algoliaAdapter: SearchAdapter = {
  async search(params): Promise<SearchResult> {
    // const client = algoliasearch(process.env.ALGOLIA_APP_ID!, process.env.ALGOLIA_API_KEY!)
    // const index = client.initIndex(params.endpoint)
    //
    // const filters = params.filterKey && params.filterVal
    //   ? `${params.filterKey}:"${params.filterVal}"`
    //   : ''
    //
    // const { hits, nbHits, page, nbPages, facets } = await index.search(params.q, {
    //   filters,
    //   page: params.page - 1,   // Algolia is 0-indexed
    //   hitsPerPage: 20,
    //   facets: ['classification', 'medium'],
    // })
    //
    // return {
    //   hits,
    //   totalHits: nbHits,
    //   page: page + 1,
    //   totalPages: nbPages,
    //   facets: facets ?? {},
    //   processingTimeMs: 0,
    //   partial: false,
    // }

    throw new Error("algoliaAdapter not yet wired up");
  },
};
