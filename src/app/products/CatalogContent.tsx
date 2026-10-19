"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useProductStore } from "@/store/useProductStore";
import FilterSidebar from "@/components/FilterSidebar";
import FilterDrawer from "@/components/FilterDrawer";
import ProductCard from "@/components/ProductCard";
import { Search, RotateCcw, LayoutGrid, ChevronRight, X } from "lucide-react";
import { SortOption, Product } from "@/types/product";

interface CatalogContentProps {
  initialProducts: Product[];
}

export default function CatalogContent({ initialProducts }: CatalogContentProps) {
  const searchParams = useSearchParams();

  // Zustand State
  const setProducts = useProductStore((state) => state.setProducts);
  const products = useProductStore((state) => state.products);
  const filters = useProductStore((state) => state.filters);
  const setFilters = useProductStore((state) => state.setFilters);
  const resetFilters = useProductStore((state) => state.resetFilters);
  const sortOption = useProductStore((state) => state.sortOption);
  const setSortOption = useProductStore((state) => state.setSortOption);
  const getFilteredProducts = useProductStore((state) => state.getFilteredProducts);
  const lastParsedIntent = useProductStore((state) => state.lastParsedIntent);

  // Initialize store with SSR products
  useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts, setProducts]);

  // Sync URL query params with filter state
  useEffect(() => {
    const categoryParam = searchParams.get("category");
    if (categoryParam) {
      setFilters({ category: categoryParam });
    }

    const searchParam = searchParams.get("search");
    if (searchParam) {
      setFilters({ searchQuery: searchParam });
    }

    const filterParam = searchParams.get("filter");
    if (filterParam === "newArrival") {
      setSortOption("newest");
    }
  }, [searchParams, setFilters, setSortOption]);

  const filteredProducts = products.length > 0 ? getFilteredProducts() : initialProducts;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      
      {/* 1. Breadcrumbs (Exact Reference Format: Home > Men) */}
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium mb-4 sm:mb-6" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground transition-colors">
          Home
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground font-semibold">
          {filters.category !== "All" ? `Men's ${filters.category}` : "Men's Footwear"}
        </span>
      </nav>

      {/* 2. Page Title & Editorial Header (Exact Reference Styling) */}
      <div className="flex flex-col md:flex-row md:items-end justify-between pb-6 mb-8 border-b border-border/70 gap-4">
        <div>
          <h1 className="font-serif font-bold text-3xl sm:text-4xl text-foreground tracking-tight">
            Men&apos;s Footwear
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 max-w-xl">
            Explore our collection of stylish and comfortable men&apos;s shoes, sandals, and slippers.
          </p>
        </div>

        {/* Sort & Mobile Filter Controls */}
        <div className="flex items-center gap-3 self-stretch sm:self-auto justify-between sm:justify-end">
          {/* Mobile Filter Drawer */}
          <FilterDrawer />

          {/* Sort Dropdown Matching Reference */}
          <div className="relative shrink-0">
            <select
              suppressHydrationWarning
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as SortOption)}
              className="pl-3.5 pr-8 py-2.5 bg-card border border-border/80 focus:border-foreground/30 rounded-full text-xs font-semibold text-foreground tracking-wide outline-none cursor-pointer appearance-none shadow-xs"
            >
              <option value="featured">Sort by: Popularity</option>
              <option value="newest">Sort by: Newest</option>
              <option value="price-asc">Sort by: Price Low to High</option>
              <option value="price-desc">Sort by: Price High to Low</option>
            </select>
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground text-[10px]">
              ▼
            </div>
          </div>
        </div>
      </div>

      {/* 3. Natural Language Search Bar with Refinements */}
      <div className="mb-6 space-y-3 max-w-2xl">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <input
            suppressHydrationWarning
            type="text"
            placeholder="Search in your own words (e.g. 'comfortable slippers under ₹400', 'sandals size 9')..."
            value={filters.searchQuery}
            onChange={(e) => setFilters({ searchQuery: e.target.value })}
            className="w-full pl-10 pr-10 py-2.5 bg-card border border-border/80 focus:border-foreground/30 rounded-full text-xs font-medium text-foreground placeholder:text-muted-foreground transition-all outline-none shadow-xs"
          />
          {filters.searchQuery && (
            <button
              onClick={() => setFilters({ searchQuery: "" })}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-0.5 text-muted-foreground hover:text-foreground rounded-full"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Intent Understanding Pills (When natural language query is parsed) */}
        {lastParsedIntent && (
          <div className="flex items-center flex-wrap gap-1.5 pt-0.5 text-xs">
            <span className="text-[11px] font-semibold text-muted-foreground mr-1">
              🎯 Understood Intent:
            </span>
            {lastParsedIntent.category && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary border border-border text-[11px] font-medium text-foreground">
                Category: {lastParsedIntent.category}
              </span>
            )}
            {lastParsedIntent.color && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary border border-border text-[11px] font-medium text-foreground">
                Color: {lastParsedIntent.color}
              </span>
            )}
            {lastParsedIntent.size && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary border border-border text-[11px] font-medium text-foreground">
                Size: {lastParsedIntent.size}
              </span>
            )}
            {lastParsedIntent.maxPrice !== undefined && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary border border-border text-[11px] font-medium text-foreground">
                Max Price: ₹{lastParsedIntent.maxPrice}
              </span>
            )}
            {lastParsedIntent.minPrice !== undefined && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary border border-border text-[11px] font-medium text-foreground">
                Min Price: ₹{lastParsedIntent.minPrice}
              </span>
            )}
            {lastParsedIntent.useCases.map((uc) => (
              <span key={uc} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 text-[11px] font-semibold">
                {uc}
              </span>
            ))}
          </div>
        )}

        {/* Quick Conversational Refinement Buttons */}
        {filters.searchQuery && (
          <div className="flex items-center flex-wrap gap-1.5 pt-1 text-[11px]">
            <span className="text-muted-foreground text-[10px] font-medium">Quick Refine:</span>
            <button
              type="button"
              onClick={() => setFilters({ searchQuery: `${filters.searchQuery} show cheaper ones` })}
              className="px-2 py-0.5 rounded-md bg-secondary/80 hover:bg-secondary text-foreground text-[11px] font-medium transition-colors cursor-pointer"
            >
              + Cheaper options
            </button>
            <button
              type="button"
              onClick={() => setFilters({ searchQuery: `${filters.searchQuery} only black` })}
              className="px-2 py-0.5 rounded-md bg-secondary/80 hover:bg-secondary text-foreground text-[11px] font-medium transition-colors cursor-pointer"
            >
              + Only black
            </button>
            <button
              type="button"
              onClick={() => setFilters({ searchQuery: `${filters.searchQuery} only brown` })}
              className="px-2 py-0.5 rounded-md bg-secondary/80 hover:bg-secondary text-foreground text-[11px] font-medium transition-colors cursor-pointer"
            >
              + Only brown
            </button>
            <button
              type="button"
              onClick={() => setFilters({ searchQuery: `${filters.searchQuery} size 9` })}
              className="px-2 py-0.5 rounded-md bg-secondary/80 hover:bg-secondary text-foreground text-[11px] font-medium transition-colors cursor-pointer"
            >
              + Size 9
            </button>
          </div>
        )}
      </div>

      {/* 4. Main Catalog Content Area */}
      <div className="flex flex-col lg:flex-row gap-8 xl:gap-10 items-start">
        {/* Desktop Filter Sidebar */}
        <FilterSidebar />

        {/* Product Grid Area */}
        <div className="flex-1 w-full">
          {/* Active Filter Chips */}
          {(filters.category !== "All" || filters.size !== "All" || filters.color !== "All" || filters.searchQuery) && (
            <div className="flex flex-wrap items-center gap-2 mb-6 p-3 bg-secondary/50 rounded-xl border border-border/60">
              <span className="text-xs font-semibold text-muted-foreground mr-1">
                Active Filters:
              </span>
              
              {filters.category !== "All" && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-card text-foreground text-xs rounded-full border border-border/80 font-medium">
                  {filters.category}
                  <button onClick={() => setFilters({ category: "All" })} className="hover:text-red-500">
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}

              {filters.size !== "All" && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-card text-foreground text-xs rounded-full border border-border/80 font-medium">
                  Size: {filters.size}
                  <button onClick={() => setFilters({ size: "All" })} className="hover:text-red-500">
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}

              {filters.color !== "All" && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-card text-foreground text-xs rounded-full border border-border/80 font-medium">
                  Color: {filters.color}
                  <button onClick={() => setFilters({ color: "All" })} className="hover:text-red-500">
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}

              {filters.searchQuery && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-card text-foreground text-xs rounded-full border border-border/80 font-medium">
                  &ldquo;{filters.searchQuery}&rdquo;
                  <button onClick={() => setFilters({ searchQuery: "" })} className="hover:text-red-500">
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}

              <button
                onClick={resetFilters}
                className="text-xs font-semibold text-muted-foreground hover:text-foreground ml-auto underline"
              >
                Reset All
              </button>
            </div>
          )}

          {/* Grid of Product Cards: 4 columns desktop, 2 columns mobile */}
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-20 bg-card rounded-3xl border border-border/70 p-8 space-y-4">
              <LayoutGrid className="h-12 w-12 text-muted-foreground/40" />
              <div className="space-y-1">
                <h3 className="font-serif font-bold text-lg text-foreground">
                  No Footwear Matches
                </h3>
                <p className="text-xs text-muted-foreground max-w-sm">
                  {filters.searchQuery
                    ? `We couldn't find any shoes matching "${filters.searchQuery}". Try relaxing price constraints or search by type.`
                    : "We couldn't find any shoes matching your selected filters. Try clearing some filters."}
                </p>
              </div>

              {/* Suggestions */}
              {filters.searchQuery && (
                <div className="pt-1 flex flex-wrap gap-2 justify-center max-w-md">
                  <button
                    type="button"
                    onClick={() => setFilters({ searchQuery: "Comfortable slippers under 400" })}
                    className="text-xs font-semibold px-3 py-1.5 rounded-full bg-secondary text-foreground hover:bg-secondary/80 cursor-pointer"
                  >
                    Slippers under ₹400
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilters({ searchQuery: "Black sandals size 9" })}
                    className="text-xs font-semibold px-3 py-1.5 rounded-full bg-secondary text-foreground hover:bg-secondary/80 cursor-pointer"
                  >
                    Black sandals size 9
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilters({ searchQuery: "Leather belts" })}
                    className="text-xs font-semibold px-3 py-1.5 rounded-full bg-secondary text-foreground hover:bg-secondary/80 cursor-pointer"
                  >
                    Leather Belts
                  </button>
                </div>
              )}

              <div className="pt-2">
                <button
                  onClick={resetFilters}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-foreground text-background font-semibold text-xs uppercase tracking-wider rounded-full shadow-xs hover:bg-foreground/85 transition-all cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Clear All Filters</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
