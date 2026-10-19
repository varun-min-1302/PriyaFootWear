"use client";

import { useState, useEffect, useMemo } from "react";
import { useProductStore } from "@/store/useProductStore";
import { X, SlidersHorizontal, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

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

export default function FilterDrawer() {
  const [isOpen, setIsOpen] = useState(false);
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
      if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
      return a.localeCompare(b);
    });
  }, [products]);

  const uniqueColors = useMemo(() => {
    const colorsSet = new Set<string>();
    products.forEach((p) => p.colors.forEach((c) => colorsSet.add(c.trim())));
    return Array.from(colorsSet).sort();
  }, [products]);

  // Prevent background scrolling when mobile drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const priceBrackets = [
    { label: "All Prices", range: [0, 5000] },
    { label: "₹200 - ₹400", range: [200, 400] },
    { label: "₹400 - ₹600", range: [400, 600] },
    { label: "₹600 - ₹800", range: [600, 800] },
    { label: "Over ₹800", range: [800, 5000] },
  ];

  return (
    <div className="lg:hidden">
      {/* Trigger Button */}
      <button
        suppressHydrationWarning
        onClick={() => setIsOpen(true)}
        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-border/80 bg-card text-foreground font-semibold text-xs tracking-wide active:scale-95 transition-all shadow-xs cursor-pointer"
      >
        <SlidersHorizontal className="h-3.5 w-3.5" />
        <span>Filters</span>
      </button>

      {/* Drawer Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-50 bg-black"
            />

            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] bg-card rounded-t-3xl border-t border-border shadow-2xl flex flex-col"
            >
              {/* Handlebar */}
              <div className="w-12 h-1 bg-neutral-300 dark:bg-neutral-700 rounded-full mx-auto my-3 shrink-0" />

              {/* Header */}
              <div className="flex items-center justify-between px-6 pb-4 border-b border-border/70">
                <h3 className="font-serif font-bold text-lg text-foreground tracking-tight">
                  Filters
                </h3>
                <div className="flex items-center gap-3">
                  <button
                    onClick={resetFilters}
                    className="text-xs font-semibold text-muted-foreground hover:text-foreground"
                  >
                    Clear All
                  </button>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1 rounded-full text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* Category */}
                <div className="space-y-3">
                  <span className="text-xs font-bold text-foreground block">
                    Category
                  </span>
                  <div className="space-y-2">
                    <label className="flex items-center justify-between text-xs text-foreground cursor-pointer">
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={filters.category === "All"}
                          onChange={() => setFilters({ category: "All" })}
                          className="w-4 h-4 rounded border-border text-foreground accent-foreground"
                        />
                        <span className={filters.category === "All" ? "font-semibold" : "text-muted-foreground"}>
                          All Categories
                        </span>
                      </div>
                      <span className="text-[11px] text-muted-foreground">({products.length})</span>
                    </label>

                    {categories.map((cat) => {
                      const isSelected = filters.category === cat;
                      const count = categoryCounts[cat] || 0;
                      return (
                        <label key={cat} className="flex items-center justify-between text-xs text-foreground cursor-pointer">
                          <div className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => setFilters({ category: isSelected ? "All" : cat })}
                              className="w-4 h-4 rounded border-border text-foreground accent-foreground"
                            />
                            <span className={isSelected ? "font-semibold" : "text-muted-foreground"}>
                              {cat}
                            </span>
                          </div>
                          <span className="text-[11px] text-muted-foreground">({count})</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Price Range */}
                <div className="space-y-3 pt-3 border-t border-border/70">
                  <span className="text-xs font-bold text-foreground block">
                    Price Range
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {priceBrackets.map((bracket) => {
                      const isSelected =
                        filters.priceRange[0] === bracket.range[0] &&
                        filters.priceRange[1] === bracket.range[1];
                      return (
                        <button
                          key={bracket.label}
                          onClick={() => setFilters({ priceRange: bracket.range as [number, number] })}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                            isSelected
                              ? "bg-foreground text-background border-foreground font-semibold"
                              : "border-border/80 text-muted-foreground"
                          }`}
                        >
                          {bracket.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sizes */}
                <div className="space-y-3 pt-3 border-t border-border/70">
                  <span className="text-xs font-bold text-foreground block">
                    Size (UK)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setFilters({ size: "All" })}
                      className={`w-9 h-8 rounded-lg text-xs font-semibold border transition-all ${
                        filters.size === "All"
                          ? "bg-foreground text-background border-foreground shadow-xs"
                          : "border-border/80 text-muted-foreground"
                      }`}
                    >
                      All
                    </button>
                    {uniqueSizes.map((size) => {
                      const isSelected = filters.size === size;
                      return (
                        <button
                          key={size}
                          onClick={() => setFilters({ size: isSelected ? "All" : size })}
                          className={`w-9 h-8 rounded-lg text-xs font-semibold border transition-all ${
                            isSelected
                              ? "bg-foreground text-background border-foreground shadow-xs"
                              : "border-border/80 text-muted-foreground"
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Colors */}
                <div className="space-y-3 pt-3 border-t border-border/70">
                  <span className="text-xs font-bold text-foreground block">
                    Color
                  </span>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={() => setFilters({ color: "All" })}
                      className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all ${
                        filters.color === "All"
                          ? "bg-foreground text-background border-foreground"
                          : "border-border/80 text-muted-foreground"
                      }`}
                    >
                      All
                    </button>
                    {uniqueColors.map((color) => {
                      const isSelected = filters.color === color;
                      const hex = COLOR_MAP[color.toLowerCase()] || "#A1A1AA";
                      return (
                        <button
                          key={color}
                          onClick={() => setFilters({ color: isSelected ? "All" : color })}
                          className={`w-7 h-7 rounded-full border transition-all relative flex items-center justify-center ${
                            isSelected
                              ? "ring-2 ring-foreground ring-offset-2 ring-offset-card scale-110"
                              : "border-border/60"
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

              </div>

              {/* Bottom Apply Action */}
              <div className="p-4 border-t border-border/70 bg-card">
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-full py-3.5 rounded-full bg-foreground text-background font-semibold text-xs uppercase tracking-wider shadow-sm active:scale-95 transition-all"
                >
                  View Products
                </button>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
