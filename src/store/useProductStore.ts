import { create } from "zustand";
import { Product, FilterState, SortOption } from "@/types/product";
import { parseSearchQuery } from "@/lib/search/queryParser";
import { rankProducts } from "@/lib/search/relevanceRanker";
import { ParsedSearchQuery } from "@/lib/search/types";

interface ProductStore {
  // State
  products: Product[];
  filters: FilterState;
  sortOption: SortOption;
  lastParsedIntent: ParsedSearchQuery | null;
  
  // Actions
  setProducts: (products: Product[]) => void;
  setFilters: (filters: Partial<FilterState>) => void;
  resetFilters: () => void;
  setSortOption: (sort: SortOption) => void;
  clearSearchQuery: () => void;
  
  // Helpers
  getFilteredProducts: () => Product[];
  getUniqueSizes: () => string[];
  getUniqueColors: () => string[];
}

const defaultFilters: FilterState = {
  category: "All",
  priceRange: [0, 5000],
  size: "All",
  color: "All",
  searchQuery: "",
};

export const useProductStore = create<ProductStore>((set, get) => ({
  products: [],
  filters: defaultFilters,
  sortOption: "featured",
  lastParsedIntent: null,

  setProducts: (products) => {
    set({ products });
  },

  setFilters: (newFilters) => {
    set((state) => {
      let updatedIntent = state.lastParsedIntent;

      // When searchQuery changes, parse natural language intent
      if (newFilters.searchQuery !== undefined) {
        if (newFilters.searchQuery.trim()) {
          updatedIntent = parseSearchQuery(
            newFilters.searchQuery,
            state.lastParsedIntent
          );
        } else {
          updatedIntent = null;
        }
      }

      return {
        filters: { ...state.filters, ...newFilters },
        lastParsedIntent: updatedIntent,
      };
    });
  },

  resetFilters: () => {
    set({
      filters: defaultFilters,
      lastParsedIntent: null,
      sortOption: "featured",
    });
  },

  clearSearchQuery: () => {
    set((state) => ({
      filters: { ...state.filters, searchQuery: "" },
      lastParsedIntent: null,
    }));
  },

  setSortOption: (sortOption) => {
    set({ sortOption });
  },

  getFilteredProducts: () => {
    const { products, filters, sortOption, lastParsedIntent } = get();

    // 1. If there is a natural language search query, use the ranking engine
    if (filters.searchQuery.trim()) {
      const parsed = lastParsedIntent || parseSearchQuery(filters.searchQuery);

      // Create hybrid intent: merge explicit sidebar filters if user manually selected them
      const effectiveIntent: ParsedSearchQuery = {
        ...parsed,
        category: filters.category !== "All" ? filters.category : parsed.category,
        color: filters.color !== "All" ? filters.color : parsed.color,
        size: filters.size !== "All" ? filters.size : parsed.size,
        minPrice: filters.priceRange[0] > 0 ? filters.priceRange[0] : parsed.minPrice,
        maxPrice: filters.priceRange[1] < 5000 ? filters.priceRange[1] : parsed.maxPrice,
        sortBy: sortOption !== "featured" ? sortOption : parsed.sortBy || sortOption,
      };

      const searchResult = rankProducts(products, effectiveIntent);
      return searchResult.results.map((r) => r.product);
    }

    // 2. Standard filter logic when no natural search text is entered
    const result = products.filter((product) => {
      if (filters.category !== "All" && product.category !== filters.category) {
        return false;
      }

      if (product.price < filters.priceRange[0] || product.price > filters.priceRange[1]) {
        return false;
      }

      if (filters.size !== "All" && !product.sizes.includes(filters.size)) {
        return false;
      }

      if (filters.color !== "All") {
        const matchesColor = product.colors.some(
          (c) => c.toLowerCase() === filters.color.toLowerCase()
        );
        if (!matchesColor) return false;
      }

      return true;
    });

    if (sortOption === "price-asc") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortOption === "price-desc") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortOption === "newest") {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else {
      result.sort((a, b) => {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    }

    return result;
  },

  getUniqueSizes: () => {
    const { products } = get();
    const sizesSet = new Set<string>();
    products.forEach((p) => p.sizes.forEach((s) => sizesSet.add(s)));
    return Array.from(sizesSet).sort((a, b) => {
      const numA = parseFloat(a);
      const numB = parseFloat(b);
      if (!isNaN(numA) && !isNaN(numB)) {
        return numA - numB;
      }
      return a.localeCompare(b);
    });
  },

  getUniqueColors: () => {
    const { products } = get();
    const colorsSet = new Set<string>();
    products.forEach((p) => p.colors.forEach((c) => colorsSet.add(c.trim())));
    return Array.from(colorsSet).sort();
  },
}));
