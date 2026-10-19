"use client";

import { useState, useEffect, useRef, useTransition, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Search, X, Loader2, Sparkles, ArrowRight, Tag } from "lucide-react";
import { executeNaturalSearch, CURATED_SEARCH_SUGGESTIONS } from "@/lib/search/productSearch";
import { ParsedSearchQuery, ScoredProduct } from "@/lib/search/types";
import { useProductStore } from "@/store/useProductStore";

interface NaturalSearchBarProps {
  isMobile?: boolean;
  onCloseMobile?: () => void;
  className?: string;
}

export default function NaturalSearchBar({
  isMobile = false,
  onCloseMobile,
  className = "",
}: NaturalSearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [, startTransition] = useTransition();

  const [parsedIntent, setParsedIntent] = useState<ParsedSearchQuery | null>(null);
  const [results, setResults] = useState<ScoredProduct[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Cached products from store (if available from previous pages)
  const storeProducts = useProductStore((state) => state.products);
  const lastIntent = useProductStore((state) => state.lastParsedIntent);
  const setStoreFilters = useProductStore((state) => state.setFilters);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced search runner
  const performSearch = useCallback(
    async (searchTerm: string) => {
      const trimmed = searchTerm.trim();
      if (!trimmed) {
        setParsedIntent(null);
        setResults([]);
        setIsSearching(false);
        return;
      }

      setIsSearching(true);
      try {
        const searchRes = await executeNaturalSearch(trimmed, {
          candidateProducts: storeProducts.length > 0 ? storeProducts : undefined,
          previousIntent: lastIntent,
        });

        startTransition(() => {
          setParsedIntent(searchRes.parsedQuery);
          setResults(searchRes.results.slice(0, 5));
          setIsSearching(false);
          setSelectedIndex(-1);
        });
      } catch (err) {
        console.error("Natural search execution error:", err);
        setIsSearching(false);
      }
    },
    [storeProducts, lastIntent]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setIsOpen(true);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (!val.trim()) {
      setParsedIntent(null);
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    debounceTimerRef.current = setTimeout(() => {
      performSearch(val);
    }, 280);
  };

  const handleClear = () => {
    setQuery("");
    setParsedIntent(null);
    setResults([]);
    setIsOpen(false);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    if (selectedIndex >= 0 && selectedIndex < results.length) {
      const selected = results[selectedIndex];
      setIsOpen(false);
      if (onCloseMobile) onCloseMobile();
      router.push(`/products/${selected.product.slug}`);
      return;
    }

    setIsOpen(false);
    if (onCloseMobile) onCloseMobile();
    setStoreFilters({ searchQuery: trimmed });
    router.push(`/products?search=${encodeURIComponent(trimmed)}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === "ArrowDown") {
        setIsOpen(true);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === "Escape") {
      setIsOpen(false);
    } else if (e.key === "Enter") {
      handleSubmit(e);
    }
  };

  const handleSelectSuggestion = (suggestionQuery: string) => {
    setQuery(suggestionQuery);
    setIsOpen(true);
    performSearch(suggestionQuery);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Search Input Bar */}
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-center">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
          
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleInputChange}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={isMobile ? "Search in your own words..." : "Search footwear in your own words..."}
            className={`w-full pl-9 pr-9 py-2 bg-secondary/70 hover:bg-secondary focus:bg-card border border-border/70 focus:border-foreground/30 rounded-full text-xs font-medium text-foreground placeholder:text-muted-foreground transition-all outline-none shadow-xs ${
              isMobile ? "py-2.5 rounded-xl text-xs" : ""
            }`}
            aria-label="Natural Language Product Search"
            aria-expanded={isOpen}
            aria-controls="natural-search-results-list"
            role="combobox"
            aria-autocomplete="list"
          />

          {isSearching ? (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
              <Loader2 className="h-3.5 w-3.5 text-muted-foreground animate-spin" />
            </div>
          ) : query ? (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-muted-foreground hover:text-foreground rounded-full hover:bg-secondary transition-colors"
              aria-label="Clear search query"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      </form>

      {/* Live Dropdown Results & Suggestions */}
      {isOpen && (
        <div
          id="natural-search-results-list"
          role="region"
          aria-label="Search suggestions and results"
          className="absolute top-full left-0 right-0 mt-2 z-50 bg-card border border-border/80 rounded-2xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 max-h-[85vh] sm:max-h-[480px] overflow-y-auto min-w-[280px] sm:min-w-[340px] md:min-w-[380px] lg:min-w-[420px]"
        >
          
          {/* A. If Query is empty: Show curated suggestions */}
          {!query.trim() ? (
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                <Sparkles className="h-3.5 w-3.5 text-foreground" />
                <span>Try Natural Language Search:</span>
              </div>
              <div className="flex flex-col space-y-1.5">
                {CURATED_SEARCH_SUGGESTIONS.map((sugg) => (
                  <button
                    key={sugg.query}
                    type="button"
                    onClick={() => handleSelectSuggestion(sugg.query)}
                    className="flex items-center justify-between p-2 rounded-xl text-left text-xs text-foreground hover:bg-secondary/70 transition-colors group cursor-pointer"
                  >
                    <span className="group-hover:translate-x-0.5 transition-transform">
                      &ldquo;{sugg.label}&rdquo;
                    </span>
                    {sugg.tag && (
                      <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                        {sugg.tag}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* B. When user has typed a query */
            <div>
              {/* Intent Understanding Badge */}
              {parsedIntent && (
                <div className="px-4 py-2.5 bg-secondary/50 border-b border-border/60 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground flex-wrap">
                    <span className="font-bold text-foreground flex items-center gap-1">
                      <Tag className="h-3 w-3" /> Understanding:
                    </span>
                    {parsedIntent.category && (
                      <span className="px-1.5 py-0.5 rounded bg-card border border-border/60 font-semibold text-foreground">
                        {parsedIntent.category}
                      </span>
                    )}
                    {parsedIntent.color && (
                      <span className="px-1.5 py-0.5 rounded bg-card border border-border/60 font-semibold text-foreground">
                        Color: {parsedIntent.color}
                      </span>
                    )}
                    {parsedIntent.size && (
                      <span className="px-1.5 py-0.5 rounded bg-card border border-border/60 font-semibold text-foreground">
                        Size: {parsedIntent.size}
                      </span>
                    )}
                    {parsedIntent.maxPrice !== undefined && (
                      <span className="px-1.5 py-0.5 rounded bg-card border border-border/60 font-semibold text-foreground">
                        Max: ₹{parsedIntent.maxPrice}
                      </span>
                    )}
                    {parsedIntent.minPrice !== undefined && (
                      <span className="px-1.5 py-0.5 rounded bg-card border border-border/60 font-semibold text-foreground">
                        Min: ₹{parsedIntent.minPrice}
                      </span>
                    )}
                    {parsedIntent.useCases.map((uc) => (
                      <span key={uc} className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 font-medium">
                        {uc}
                      </span>
                    ))}
                    {parsedIntent.sortBy === "price-asc" && (
                      <span className="px-1.5 py-0.5 rounded bg-card border border-border/60 font-semibold text-foreground">
                        Cheapest first
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Product Match Items */}
              {results.length > 0 ? (
                <div className="divide-y divide-border/40">
                  {results.map((item, idx) => {
                    const isSelected = selectedIndex === idx;
                    const discount = item.product.original_price
                      ? Math.round(
                          ((item.product.original_price - item.product.price) /
                            item.product.original_price) *
                            100
                        )
                      : null;

                    return (
                      <Link
                        key={item.product.id}
                        href={`/products/${item.product.slug}`}
                        onClick={() => {
                          setIsOpen(false);
                          if (onCloseMobile) onCloseMobile();
                        }}
                        className={`flex items-center gap-3 p-3 transition-colors ${
                          isSelected ? "bg-secondary" : "hover:bg-secondary/60"
                        }`}
                      >
                        <div className="w-12 h-12 rounded-xl bg-secondary shrink-0 relative overflow-hidden border border-border/50">
                          {item.product.images?.[0] ? (
                            <Image
                              src={item.product.images[0]}
                              alt={item.product.name}
                              fill
                              sizes="48px"
                              className="object-contain p-1"
                            />
                          ) : (
                            <div className="w-full h-full bg-secondary" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-semibold text-foreground truncate">
                            {item.product.name}
                          </h4>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs font-bold text-foreground">
                              ₹{item.product.price}
                            </span>
                            {discount !== null && discount > 0 && (
                              <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                                {discount}% OFF
                              </span>
                            )}
                            <span className="text-[10px] text-muted-foreground">
                              • {item.product.category}
                            </span>
                          </div>
                          {item.matchReasons.length > 0 && (
                            <p className="text-[10px] text-muted-foreground truncate mt-0.5">
                              {item.matchReasons.slice(0, 2).join(" • ")}
                            </p>
                          )}
                        </div>

                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0 opacity-60" />
                      </Link>
                    );
                  })}

                  {/* View All Button */}
                  <div className="p-3 bg-secondary/30">
                    <button
                      type="button"
                      onClick={() => handleSubmit()}
                      className="w-full py-2.5 px-4 rounded-xl bg-foreground text-background text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-foreground/85 transition-colors cursor-pointer"
                    >
                      <span>View all matching results in catalog</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ) : !isSearching ? (
                /* Empty state */
                <div className="p-6 text-center space-y-3">
                  <p className="text-xs font-semibold text-foreground">
                    No products matched &ldquo;{query}&rdquo;
                  </p>
                  <p className="text-[11px] text-muted-foreground max-w-xs mx-auto leading-relaxed">
                    Try adjusting your price ceiling, checking available sizes (6 to 11), or browsing our curated sandals and slippers.
                  </p>
                  <div className="pt-2 flex flex-wrap gap-1.5 justify-center">
                    <button
                      type="button"
                      onClick={() => handleSelectSuggestion("Comfortable slippers under 400")}
                      className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-secondary text-foreground hover:bg-secondary/80 cursor-pointer"
                    >
                      Slippers under ₹400
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectSuggestion("Black sandals size 9")}
                      className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-secondary text-foreground hover:bg-secondary/80 cursor-pointer"
                    >
                      Black sandals size 9
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectSuggestion("Leather belts")}
                      className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-secondary text-foreground hover:bg-secondary/80 cursor-pointer"
                    >
                      Leather Belts
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          )}

        </div>
      )}
    </div>
  );
}
