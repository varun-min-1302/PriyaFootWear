"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export interface CategoryItem {
  name: string;
  slug: string;
  image: string;
  count: number;
  description: string;
}

interface FeaturedCategoriesProps {
  categories?: CategoryItem[];
}

export default function FeaturedCategories({ categories }: FeaturedCategoriesProps) {
  // Filter out any categories without valid products
  const displayCategories = (categories || []).filter((c) => c.count > 0);

  if (displayCategories.length === 0) {
    return null;
  }

  return (
    <section className="py-16 sm:py-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header Matching Reference */}
        <div className="flex items-end justify-between mb-8 sm:mb-10">
          <div>
            <h2 className="font-serif font-bold text-2xl sm:text-3xl text-foreground tracking-tight">
              Shop by Category
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Explore our collections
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

        {/* Category Cards Grid (4 columns on desktop, 2 columns on mobile) */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {displayCategories.map((cat, idx) => {
            // Clean up name: "Sandals Collection" -> "Sandals", "Slippers & Flip-Flops" -> "Slippers"
            const shortName = cat.slug;

            return (
              <motion.div
                key={cat.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
              >
                <Link
                  href={`/products?category=${encodeURIComponent(cat.slug)}`}
                  className="group flex flex-col bg-card border border-border/70 hover:border-foreground/30 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-md"
                >
                  {/* Category Image Container */}
                  <div className="relative aspect-square w-full bg-[#F3F0EA] dark:bg-[#1E1D1B] overflow-hidden p-4 flex items-center justify-center">
                    <Image
                      src={cat.image || "/images/hero/slide-1-v3.png"}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-contain group-hover:scale-105 transition-transform duration-500 p-2"
                    />
                  </div>

                  {/* Category Info */}
                  <div className="p-3.5 sm:p-4.5 flex items-center justify-between">
                    <div>
                      <h3 className="font-serif font-bold text-base sm:text-lg text-foreground group-hover:text-accent transition-colors">
                        {shortName}
                      </h3>
                      <span className="text-[11px] text-muted-foreground block mt-0.5">
                        {cat.count} {cat.count === 1 ? "Product" : "Products"}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-foreground group-hover:translate-x-1 transition-transform">
                      Shop Now <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
