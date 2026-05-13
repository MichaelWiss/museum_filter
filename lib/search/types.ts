// lib/search/types.ts
// This file is the contract. Every adapter, every UI component,
// every test depends on these shapes — nothing else.

export interface SearchParams {
  endpoint: "artworks" | "artists" | "exhibitions";
  q: string;
  filterKey: string;
  filterVal: string;
  sort: "" | "title+asc" | "title+desc";
  page: number;
  signal?: AbortSignal;
}

export interface FacetCount {
  value: string;
  count: number;
}

export interface SearchResult {
  hits: ArtObject[];
  totalHits: number;
  page: number;
  totalPages: number;
  facets: Record<string, FacetCount[]>;
  processingTimeMs: number;
  partial: boolean; // true if some items failed to load (partial failure mode)
}

// The adapter interface — the only thing searchClient cares about.
// whitneyAdapter, algoliaAdapter, elasticAdapter all satisfy this shape.
export interface SearchAdapter {
  search(params: SearchParams): Promise<SearchResult>;
}

// ── Domain objects ────────────────────────────────────────────────────────────

export interface ArtObject {
  id: number;
  type: "artworks" | "artists" | "exhibitions";
  attributes: ArtworkAttributes | ArtistAttributes | ExhibitionAttributes;
}

export interface ArtworkAttributes {
  title: string;
  artist_display_name?: string;
  artist?: string;
  date_display?: string;
  date?: string;
  medium?: string;
  dimensions?: string;
  classification?: string;
  accession_number?: string;
  credit_line?: string;
  image_url?: string;
  primary_image_url?: string;
  url?: string;
}

export interface ArtistAttributes {
  name: string;
  nationality?: string;
  birth_year?: number;
  birth_place?: string;
  death_year?: number;
  death_place?: string;
  dates?: string;
  url?: string;
}

export interface ExhibitionAttributes {
  title: string;
  start_date?: string;
  end_date?: string;
  location?: string;
  floor?: string;
  status?: string;
  description?: string;
  image_url?: string;
  hero_image_url?: string;
  url?: string;
}
