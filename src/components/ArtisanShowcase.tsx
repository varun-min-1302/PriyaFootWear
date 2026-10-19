"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";

export default function ArtisanShowcase() {
  return (
    <section className="py-20 bg-background border-t border-border/60 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Storytelling content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 space-y-5 text-left"
          >
            {/* Tag */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary border border-border">
              <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-muted-foreground">
                Artisan Spotlight
              </span>
            </div>

            {/* Headline with mixed font styles matching mockup */}
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif text-foreground tracking-tight leading-tight">
              The Art of <br />
              <span className="italic font-normal">the Artisan</span>
            </h2>

            {/* Body paragraph */}
            <p className="text-xs sm:text-sm text-muted-foreground font-sans leading-relaxed max-w-lg">
              Engineered for the modern gentleman. Each stitch narrates a legacy of craftsmanship, blending ergonomic precision with timeless silhouette.
            </p>

            {/* Premium Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2 items-stretch sm:items-center">
              <a
                href="https://wa.me/918374284265?text=Hello%20Priya%20Foot%20Wear,%20I%20am%20interested%20in%20securing%20the%20LeeFox%20hand-burnished%20calfskin%20sandal."
                target="_blank"
                rel="noopener noreferrer"
                className="text-center px-6 py-3.5 rounded-full bg-foreground text-background font-semibold text-xs uppercase tracking-wider hover:bg-foreground/90 transition-all shadow-xs cursor-pointer"
              >
                Inquire on WhatsApp
              </a>
              
              <Link
                href="/products"
                className="text-center px-6 py-3.5 rounded-full border border-border text-foreground font-semibold text-xs uppercase tracking-wider hover:bg-secondary transition-all cursor-pointer"
              >
                View Collection
              </Link>
            </div>
          </motion.div>

          {/* Right Column: Editorial Product Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-6 flex justify-center items-center relative"
          >
            {/* Aspect Container */}
            <div className="relative w-full max-w-[440px] aspect-[4/5] sm:aspect-[3/4] overflow-hidden rounded-2xl border border-border/80 shadow-xs group bg-[#F1EFEA]">
              <Image
                src="/images/products/leefox-699-leefox-chappal-4.png"
                alt="LeeFox Hand-Burnished Sandal"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-[8000ms] scale-100 group-hover:scale-105"
              />

              {/* Floating Information Overlay Card */}
              <div className="absolute bottom-5 right-5 left-5 sm:left-auto sm:w-[240px] bg-card/95 border border-border backdrop-blur-md rounded-xl p-4 shadow-sm flex flex-col items-start text-left z-20">
                <span className="text-xl sm:text-2xl font-serif italic font-semibold text-foreground leading-none">
                  01
                </span>
                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-muted-foreground mt-2">
                  Handcrafted
                </span>
                <span className="text-xs sm:text-sm font-serif font-bold text-foreground uppercase mt-0.5 leading-tight">
                  Hand-Burnished Calfskin
                </span>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
