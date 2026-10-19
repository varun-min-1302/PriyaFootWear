"use client";

import { useMemo } from "react";
import { useProductStore } from "@/store/useProductStore";
import { RotateCcw, Check } from "lucide-react";

const COLOR_MAP: Record<string, string> = {
  black: "#171717",
  brown: "#6E472A",
  tan: "#C9A780",
  navy: "#1B2F5B",
  blue: "#2563EB",
  white: "#FFFFFF",
  olive: "#5A6849",
  chocolate: "#4A3324",
  gray: "#71717A",
  red: "#DC2626",
};

export default function FilterSidebar() {
  const products = useProductStore((state) => state.products);
  const filters = useProductStore((state) => state.filters);
  const setFilters = useProductStore((state) => state.setFilters);
  const resetFilters = useProductStore((state) => state.resetFilters);

  // Compute category counts dynamically
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    products.forEach((p) => {
      if (p.category) {
        counts[p.category] = (counts[p.category] || 0) + 1;
      }
    });
    return counts;
  }, [products]);

  const categories = useMemo(() => {
    return Object.keys(categoryCounts).sort();
  }, [categoryCounts]);

  const uniqueSizes = useMemo(() => {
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
  }, [products]);

  const uniqueColors = useMemo(() => {
    const colorsSet = new Set<string>();
    products.forEach((p) => p.colors.forEach((c) => colorsSet.add(c.trim())));
    return Array.from(colorsSet).sort();
  }, [products]);

  const priceBrackets = [
    { label: "All Prices", range: [0, 5000] },
    { label: "₹200 - ₹400", range: [200, 400] },
    { label: "₹400 - ₹600", range: [400, 600] },
    { label: "₹600 - ₹800", range: [600, 800] },
    { label: "Over ₹800", range: [800, 5000] },
  ];

  return (
    <aside className="w-64 shrink-0 hidden lg:block space-y-7 sticky top-24 h-[fit-content] pb-8 pr-2">
      {/* Header with Clear All */}
      <div className="flex items-center justify-between border-b border-border/70 pb-3">
        <h3 className="font-serif font-bold text-base text-foreground tracking-tight">
          Filters
        </h3>
        <button
          suppressHydrationWarning
          onClick={resetFilters}
          className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          Clear All
        </button>
      </div>

      {/* 1. Category Filter (Checklist Style from Reference) */}
      <div className="space-y-3">
        <span className="text-xs font-bold text-foreground block">
          Category
        </span>
        <div className="space-y-2">
          {/* All categories option */}
          <label className="flex items-center justify-between text-xs text-foreground cursor-pointer group select-none">
            <div className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={filters.category === "All"}
                onChange={() => setFilters({ category: "All" })}
                className="w-4 h-4 rounded border-border/80 text-foreground accent-foreground focus:ring-0 cursor-pointer"
              />
              <span className={filters.category === "All" ? "font-semibold" : "text-muted-foreground group-hover:text-foreground"}>
                All Categories
              </span>
            </div>
            <span className="text-[11px] text-muted-foreground">
              ({products.length})
            </span>
          </label>

          {/* Dynamic categories from real product data */}
          {categories.map((cat) => {
            const isSelected = filters.category === cat;
            const count = categoryCounts[cat] || 0;

            return (
              <label
                key={cat}
                className="flex items-center justify-between text-xs text-foreground cursor-pointer group select-none"
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => setFilters({ category: isSelected ? "All" : cat })}
                    className="w-4 h-4 rounded border-border/80 text-foreground accent-foreground focus:ring-0 cursor-pointer"
                  />
                  <span className={isSelected ? "font-semibold" : "text-muted-foreground group-hover:text-foreground"}>
                    {cat}
                  </span>
                </div>
                <span className="text-[11px] text-muted-foreground">
                  ({count})
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 2. Price Range Filter */}
      <div className="space-y-3 pt-2 border-t border-border/70">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-foreground">
            Price Range
          </span>
          <span className="text-[11px] text-muted-foreground">
            ₹{filters.priceRange[0]} - ₹{filters.priceRange[1] >= 5000 ? "3,000+" : filters.priceRange[1]}
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          {priceBrackets.map((bracket) => {
            const isSelected =
              filters.priceRange[0] === bracket.range[0] &&
              filters.priceRange[1] === bracket.range[1];

            return (
              <button
                suppressHydrationWarning
                key={bracket.label}
                onClick={() => setFilters({ priceRange: bracket.range as [number, number] })}
                className={`text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-foreground text-background font-semibold"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                }`}
              >
                {bracket.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Size Filter (Grid of numbered box pills from Reference) */}
      <div className="space-y-3 pt-2 border-t border-border/70">
        <span className="text-xs font-bold text-foreground block">
          Size (UK)
        </span>
        <div className="flex flex-wrap gap-1.5">
          {/* All Sizes */}
          <button
            suppressHydrationWarning
            onClick={() => setFilters({ size: "All" })}
            className={`w-9 h-8 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              filters.size === "All"
                ? "bg-foreground text-background border-foreground shadow-xs"
                : "border-border/80 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
            }`}
          >
            All
          </button>

          {/* Dynamic Sizes */}
          {uniqueSizes.map((size) => {
            const isSelected = filters.size === size;
            return (
              <button
                suppressHydrationWarning
                key={size}
                onClick={() => setFilters({ size: isSelected ? "All" : size })}
                className={`w-9 h-8 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  isSelected
                    ? "bg-foreground text-background border-foreground shadow-xs"
                    : "border-border/80 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Color Swatches (Circular Color Dots from Reference) */}
      <div className="space-y-3 pt-2 border-t border-border/70">
        <span className="text-xs font-bold text-foreground block">
          Color
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {/* All Colors */}
          <button
            suppressHydrationWarning
            onClick={() => setFilters({ color: "All" })}
            className={`px-2.5 py-1 text-[11px] font-semibold rounded-full border transition-all cursor-pointer ${
              filters.color === "All"
                ? "bg-foreground text-background border-foreground"
                : "border-border/80 text-muted-foreground hover:text-foreground"
            }`}
          >
            All
          </button>

          {uniqueColors.map((color) => {
            const isSelected = filters.color === color;
            const hex = COLOR_MAP[color.toLowerCase()] || "#A1A1AA";

            return (
              <button
                suppressHydrationWarning
                key={color}
                title={color}
                onClick={() => setFilters({ color: isSelected ? "All" : color })}
                className={`w-6 h-6 rounded-full border transition-all relative flex items-center justify-center cursor-pointer ${
                  isSelected
                    ? "ring-2 ring-foreground ring-offset-2 ring-offset-background scale-110"
                    : "border-border/60 hover:scale-105"
                }`}
                style={{ backgroundColor: hex }}
                aria-label={color}
              >
                {isSelected && (
                  <Check
                    className={`h-3 w-3 ${
                      hex === "#FFFFFF" || hex === "#F8F6F1" || hex === "#C9A780"
                        ? "text-black"
                        : "text-white"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
