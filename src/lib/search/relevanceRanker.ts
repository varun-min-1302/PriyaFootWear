import { Product } from "@/types/product";
import { ParsedSearchQuery, ScoredProduct, SearchResult } from "./types";
import { USE_CASE_PATTERNS } from "./queryParser";

/**
 * Calculates a match score for a product against a parsed natural language query.
 */
function scoreProduct(
  product: Product,
  query: ParsedSearchQuery
): { score: number; matchReasons: string[]; matchedTerms: string[] } {
  let score = 0;
  const matchReasons: string[] = [];
  const matchedTerms: string[] = [];

  const nameLower = product.name.toLowerCase();
  const descLower = product.description.toLowerCase();
  const catLower = product.category.toLowerCase();
  const matLower = (product.material || "").toLowerCase();

  // 1. Exact Name / High Similarity Match (+100)
  if (nameLower.includes(query.normalizedQuery)) {
    score += 100;
    matchReasons.push("Exact title match");
    matchedTerms.push(query.normalizedQuery);
  }

  // 2. Category Match (+40)
  if (query.category) {
    if (catLower === query.category.toLowerCase()) {
      score += 45;
      matchReasons.push(`Category: ${query.category}`);
      matchedTerms.push(query.category);
    }
  }

  // 3. Brand Match (+35)
  if (query.brand) {
    if (nameLower.includes(query.brand.toLowerCase())) {
      score += 35;
      matchReasons.push(`Brand: ${query.brand}`);
      matchedTerms.push(query.brand);
    }
  }

  // 4. Color Match (+30)
  if (query.color) {
    const colorLower = query.color.toLowerCase();
    const hasColor = product.colors.some((c) => c.toLowerCase().includes(colorLower));
    if (hasColor || nameLower.includes(colorLower)) {
      score += 30;
      matchReasons.push(`Color: ${query.color}`);
      matchedTerms.push(query.color);
    }
  }

  // 5. Size Match (+25)
  if (query.size) {
    if (product.sizes.includes(query.size)) {
      score += 25;
      matchReasons.push(`Size: ${query.size} available`);
      matchedTerms.push(`Size ${query.size}`);
    }
  }

  // 6. Use-Case & Intent Matching (+20 per matched use-case)
  for (const useCase of query.useCases) {
    const pattern = USE_CASE_PATTERNS[useCase];
    if (pattern) {
      const inName = pattern.test(nameLower);
      const inDesc = pattern.test(descLower);
      const inMat = pattern.test(matLower);

      if (inName || inDesc || inMat) {
        score += 25;
        const label = useCase.charAt(0).toUpperCase() + useCase.slice(1);
        matchReasons.push(`Designed for ${label}`);
        matchedTerms.push(useCase);
      }
    }
  }

  // 7. General Keywords Matching (+15 in name, +8 in description/material)
  for (const kw of query.keywords) {
    if (nameLower.includes(kw)) {
      score += 18;
      matchedTerms.push(kw);
    } else if (descLower.includes(kw) || matLower.includes(kw)) {
      score += 8;
      matchedTerms.push(kw);
    }
  }

  // 8. Quality & Popularity Bonus (small tie-breakers)
  if (product.featured) {
    score += 5;
  }
  if (product.newArrival) {
    score += 3;
  }

  return {
    score,
    matchReasons: Array.from(new Set(matchReasons)),
    matchedTerms: Array.from(new Set(matchedTerms)),
  };
}

/**
 * Filter and rank products according to the parsed search query.
 */
export function rankProducts(
  products: Product[],
  parsedQuery: ParsedSearchQuery
): SearchResult {
  // If the query is completely empty, return all products with 0 score
  if (!parsedQuery.normalizedQuery && !parsedQuery.category && !parsedQuery.color && !parsedQuery.size && parsedQuery.maxPrice === undefined) {
    return {
      parsedQuery,
      results: products.map((p) => ({
        product: p,
        score: 0,
        matchReasons: [],
        matchedTerms: [],
      })),
      totalMatches: products.length,
    };
  }

  // Phase 1: Apply strict filters
  const applyFilters = (relaxCategory: boolean, relaxColor: boolean): Product[] => {
    return products.filter((product) => {
      // Strict Price Bounds (Non-negotiable)
      if (parsedQuery.minPrice !== undefined && product.price < parsedQuery.minPrice) {
        return false;
      }
      if (parsedQuery.maxPrice !== undefined && product.price > parsedQuery.maxPrice) {
        return false;
      }

      // Strict Size Filter
      if (parsedQuery.size && !product.sizes.includes(parsedQuery.size)) {
        return false;
      }

      // Brand Filter
      if (parsedQuery.brand && !product.name.toLowerCase().includes(parsedQuery.brand.toLowerCase())) {
        return false;
      }

      // Category Filter (strict unless relaxed)
      if (!relaxCategory && parsedQuery.category) {
        if (product.category.toLowerCase() !== parsedQuery.category.toLowerCase()) {
          return false;
        }
      }

      // Color Filter (strict unless relaxed)
      if (!relaxColor && parsedQuery.color) {
        const cLower = parsedQuery.color.toLowerCase();
        const hasColor = product.colors.some((c) => c.toLowerCase().includes(cLower)) ||
                         product.name.toLowerCase().includes(cLower);
        if (!hasColor) {
          return false;
        }
      }

      return true;
    });
  };

  // 1. Try strict filtering first
  let candidates = applyFilters(false, false);
  let relaxedFilter = false;

  // 2. If 0 results, relax color first (if query had other terms)
  if (candidates.length === 0 && parsedQuery.color && (parsedQuery.keywords.length > 0 || parsedQuery.category || parsedQuery.useCases.length > 0)) {
    candidates = applyFilters(false, true);
    relaxedFilter = true;
  }

  // 3. If still 0 results, relax category as well (so users searching "formal shoes" in a sandals/slippers catalog find formal brown sandals)
  if (candidates.length === 0 && parsedQuery.category && (parsedQuery.keywords.length > 0 || parsedQuery.useCases.length > 0 || parsedQuery.color)) {
    candidates = applyFilters(true, true);
    relaxedFilter = true;
  }

  // Score candidate products
  const scoredProducts: ScoredProduct[] = [];

  for (const product of candidates) {
    const { score, matchReasons, matchedTerms } = scoreProduct(product, parsedQuery);

    // If there were explicit keywords/categories/use cases and score is 0, only include if strict filters (like price/size) were the only ask
    const hasExplicitIntent = parsedQuery.category || parsedQuery.color || parsedQuery.keywords.length > 0 || parsedQuery.useCases.length > 0;
    if (hasExplicitIntent && score <= 0 && candidates.length > 5) {
      continue;
    }

    scoredProducts.push({
      product,
      score,
      matchReasons,
      matchedTerms,
    });
  }

  // Apply Sorting
  if (parsedQuery.sortBy === "price-asc") {
    scoredProducts.sort((a, b) => a.product.price - b.product.price || b.score - a.score);
  } else if (parsedQuery.sortBy === "price-desc") {
    scoredProducts.sort((a, b) => b.product.price - a.product.price || b.score - a.score);
  } else {
    // Default: Best relevance score first, then featured, then newest
    scoredProducts.sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      if (a.product.featured && !b.product.featured) return -1;
      if (!a.product.featured && b.product.featured) return 1;
      return new Date(b.product.createdAt).getTime() - new Date(a.product.createdAt).getTime();
    });
  }

  return {
    parsedQuery,
    results: scoredProducts,
    totalMatches: scoredProducts.length,
    relaxedFilter,
  };
}
