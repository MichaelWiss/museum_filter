// lib/search/searchClient.ts
// Thin wrapper around an adapter.
// - Stamps processingTimeMs
// - Manages AbortController so superseded requests don't resolve
// - The adapter import is the ONLY line that changes when swapping backends

import { whitneyAdapter } from "./adapters/whitneyAdapter";
// import { algoliaAdapter } from './adapters/algoliaAdapter'  // ← swap here

import type { SearchParams, SearchResult } from "./types";

// Single shared controller — cancels in-flight request when a new one starts
let activeController: AbortController | null = null;

export const searchClient = {
  async search(params: Omit<SearchParams, "signal">): Promise<SearchResult> {
    // Cancel previous in-flight request
    activeController?.abort();
    activeController = new AbortController();

    const t0 = performance.now();

    const result = await whitneyAdapter.search({
      ...params,
      signal: activeController.signal,
    });

    return {
      ...result,
      processingTimeMs: Math.round(performance.now() - t0),
    };
  },
};
