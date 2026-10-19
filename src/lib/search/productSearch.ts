import { Product } from "@/types/product";
import { parseSearchQuery } from "./queryParser";
import { rankProducts } from "./relevanceRanker";
import { ParsedSearchQuery, SearchResult, SearchSuggestion } from "./types";
import { createClient } from "@/lib/supabase/client";

export const CURATED_SEARCH_SUGGESTIONS: SearchSuggestion[] = [
  { label: "Comfortable slippers for daily use under ₹400", query: "Comfortable slippers for daily use under 400", tag: "Daily Wear" },
  { label: "Black sandals for walking", query: "Black sandals for walking", tag: "Comfort" },
  { label: "Brown formal shoes for office", query: "Brown formal shoes for office", tag: "Formal" },
  { label: "Lightweight footwear for rainy weather", query: "Lightweight footwear for rainy weather", tag: "Waterproof" },
  { label: "Show me size 9 sandals", query: "Sandals size 9", tag: "Size 9" },
  { label: "Cheapest black slippers", query: "Cheapest black slippers", tag: "Budget" },
  { label: "High-grade leather belts", query: "Leather belts", tag: "Accessories" },
];

/**
 * Executes a natural language search against an array of products or live Supabase.
 */
export async function executeNaturalSearch(
  query: string,
  options?: {
    candidateProducts?: Product[];
    previousIntent?: ParsedSearchQuery | null;
  }
): Promise<SearchResult> {
  const parsed = parseSearchQuery(query, options?.previousIntent);

  let products = options?.candidateProducts;

  if (!products || products.length === 0) {
    try {
      const supabase = createClient();
      let dbQuery = supabase
        .from("products")
        .select("*")
        .eq("status", "published");

      // Apply initial database level filters when definite
      if (parsed.maxPrice !== undefined) {
        dbQuery = dbQuery.lte("price", parsed.maxPrice);
      }
      if (parsed.minPrice !== undefined) {
        dbQuery = dbQuery.gte("price", parsed.minPrice);
      }

      const { data, error } = await dbQuery;

      if (!error && data) {
        products = data.map((row: any) => ({
          id: row.id,
          name: row.name,
          slug: row.slug,
          description: row.description,
          price: Number(row.price),
          category: row.category,
          sizes: row.sizes || [],
          colors: row.colors || [],
          images: row.images || [],
          material: row.material,
          featured: Boolean(row.featured),
          newArrival: Boolean(row.newArrival),
          original_price: row.original_price ? Number(row.original_price) : undefined,
          enquiry_count: row.enquiry_count,
          share_count: row.share_count,
          view_count: row.view_count,
          status: row.status,
          createdAt: row.createdAt || row.created_at,
        }));
      }
    } catch (e) {
      console.error("Natural search database fallback error:", e);
    }
  }

  return rankProducts(products || [], parsed);
}
