import { Product, SortOption } from "@/types/product";

export interface ParsedSearchQuery {
  rawQuery: string;
  normalizedQuery: string;
  
  // Structured Filters Extracted
  category?: string; // "Sandals", "Slippers", "Casual", "Formal", "Sports", "Belts", etc.
  minPrice?: number;
  maxPrice?: number;
  color?: string;
  size?: string;
  brand?: string;
  
  // Extracted Intent & Keywords
  useCases: string[]; // e.g. ["daily", "walking", "office", "rainy", "comfort", "lightweight"]
  keywords: string[]; // remaining descriptive tokens
  
  // Sorting Intent
  sortBy?: SortOption;
  
  // Refinement flags
  isRefinement?: boolean;
  refinementType?: "color" | "price" | "size" | "category" | "general";
}

export interface ScoredProduct {
  product: Product;
  score: number;
  matchReasons: string[];
  matchedTerms: string[];
}

export interface SearchResult {
  parsedQuery: ParsedSearchQuery;
  results: ScoredProduct[];
  totalMatches: number;
  relaxedFilter?: boolean;
}

export interface SearchSuggestion {
  label: string;
  query: string;
  tag?: string;
}
