"use client";

import { useState, useMemo } from "react";
import Hero from "@/components/Hero";
import FeaturedCategories, { CategoryItem } from "@/components/FeaturedCategories";
import ProductCard from "@/components/ProductCard";
import RecentlyViewed from "@/components/RecentlyViewed";
import Testimonials from "@/components/Testimonials";
import { MessageSquare, PhoneCall, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Product } from "@/types/product";

interface HomeClientProps {
  featuredProducts: Product[];
  newArrivalProducts: Product[];
  bestSellerProducts: Product[];
  heroProducts: Product[];
  categories?: CategoryItem[];
}

export default function HomeClient({
  featuredProducts,
  newArrivalProducts,
  bestSellerProducts,
  categories,
}: HomeClientProps) {
  // Category tabs state for the Featured Products section
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // Extract unique categories from featuredProducts or fallback
  const availableCategories = useMemo(() => {
    const cats = new Set<string>();
    cats.add("All");
    featuredProducts.forEach((p) => {
      if (p.category) cats.add(p.category);
    });
    return Array.from(cats);
  }, [featuredProducts]);

  // Filter products by selected category tab
  const displayFeatured = useMemo(() => {
    if (selectedCategory === "All") return featuredProducts;
    return featuredProducts.filter((p) => p.category === selectedCategory);
  }, [featuredProducts, selectedCategory]);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* 1. Editorial Hero with Asymmetric Split Layout & Trust Bar */}
      <Hero />

      {/* 2. Shop by Category (Derived Dynamically from DB) */}
      <FeaturedCategories categories={categories} />

      {/* 3. Featured Products Section (Exact Reference Layout) */}
      <section className="py-16 sm:py-20 bg-background border-t border-border/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header Row: Title, Category Tabs, and View All */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-5">
            <div>
              <h2 className="font-serif font-bold text-2xl sm:text-3xl text-foreground tracking-tight">
                Featured Products
              </h2>
              
              {/* Filter Tabs Matching Reference */}
              <div className="flex items-center flex-wrap gap-2 mt-4">
                {availableCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
                      selectedCategory === cat
                        ? "bg-foreground text-background shadow-xs"
                        : "bg-secondary/80 text-muted-foreground hover:text-foreground hover:bg-secondary"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <Link
              href="/products"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-foreground hover:text-accent transition-colors group self-start md:self-end"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Product Grid: 4 columns desktop, 2 columns mobile */}
          {displayFeatured.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">
              No products found in this category.
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6">
              {displayFeatured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

        </div>
      </section>

      {/* 4. New Arrivals Promotional Banner (Exact Reference Layout) */}
      <section className="py-12 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#EFEAE2] dark:bg-[#1C1B1A] border border-border/80 rounded-3xl p-6 sm:p-10 md:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
            
            <div className="space-y-3 sm:space-y-4 max-w-md relative z-10 text-center md:text-left">
              <span className="text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase text-muted-foreground">
                Just Landed
              </span>
              <h3 className="font-serif font-bold text-3xl sm:text-4xl text-foreground tracking-tight leading-tight">
                New Arrivals
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground font-medium leading-relaxed">
                Fresh Styles. More Comfort. Discover the latest handcrafted men&apos;s sandals, slides, and footwear designed for daily ease.
              </p>
              <div className="pt-2">
                <Link
                  href="/products?filter=newArrival"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-foreground text-background hover:bg-foreground/85 text-xs font-semibold tracking-wider uppercase transition-all shadow-sm"
                >
                  <span>Shop New Arrivals</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="relative w-full md:w-80 lg:w-96 h-48 sm:h-56 md:h-64 pointer-events-none">
              <Image
                src="/images/hero/slide-2-v3.png"
                alt="New Arrivals Footwear"
                fill
                sizes="(max-width: 768px) 100vw, 400px"
                className="object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.1)]"
              />
            </div>

          </div>
        </div>
      </section>

      {/* 5. Best Sellers Section */}
      {bestSellerProducts.length > 0 && (
        <section className="py-16 bg-background border-t border-border/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-8 sm:mb-10">
              <div>
                <h2 className="font-serif font-bold text-2xl sm:text-3xl text-foreground tracking-tight">
                  Best Sellers
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                  Customer favorites and most-enquired footwear
                </p>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-foreground hover:text-accent transition-colors group"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6">
              {bestSellerProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Recently Viewed Products */}
      <RecentlyViewed />

      {/* 7. Customer Testimonials */}
      <Testimonials />

      {/* 8. WhatsApp Direct Inquiry Callout (Editorial & Refined) */}
      <section className="py-20 bg-secondary/40 border-t border-border/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary border border-border/80 text-xs font-semibold text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-accent" />
            <span>Direct Store Assistance & Quality Guarantee</span>
          </div>

          <h2 className="font-serif font-bold text-3xl sm:text-4xl md:text-5xl text-foreground tracking-tight leading-tight">
            Looking for Your <span className="italic font-normal">Perfect Fit?</span>
          </h2>

          <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Have questions about sizes, materials, or current stock? Chat directly with our shop specialists on WhatsApp for immediate guidance.
          </p>

          <div className="flex flex-col sm:flex-row gap-3.5 justify-center items-center pt-2">
            <a
              href="https://wa.me/918374284265?text=Hello%20Priya%20Foot%20Wear,%20I%20am%20looking%20for%20shoes.%20Please%20guide%20me%20with%20what%20is%20available."
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs uppercase tracking-wider transition-all shadow-sm active:scale-95"
            >
              <MessageSquare className="h-4 w-4" />
              <span>WhatsApp Inquiry</span>
            </a>

            <a
              href="tel:+918374284265"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-card border border-border hover:bg-secondary text-foreground font-semibold text-xs uppercase tracking-wider transition-all active:scale-95"
            >
              <PhoneCall className="h-4 w-4 text-accent" />
              <span>Call Store: +91 83742 84265</span>
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}
