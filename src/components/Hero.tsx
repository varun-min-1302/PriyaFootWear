"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles, Award, ShieldCheck, MessageCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const HERO_SLIDES = [
  {
    id: "slide-1",
    tagline: "New Season 2026",
    title1: "Step into",
    title2: "Every Story",
    desc: "Stylish. Comfortable. For Every You.",
    image: "/images/hero/slide-3-v3.png",
    accent: "#EAE5DC",
    href: "/products",
    category: "Men's Collection",
  },
  {
    id: "slide-2",
    tagline: "Classic Comfort",
    title1: "Crafted for",
    title2: "All-Day Ease",
    desc: "Lightweight soles and ergonomic fit for daily wear.",
    image: "/images/hero/slide-2-v3.png",
    accent: "#F2EFE8",
    href: "/products?category=Sandals",
    category: "Sandals & Slides",
  },
  {
    id: "slide-3",
    tagline: "Summer Relaxation",
    title1: "Pure Ease &",
    title2: "Fresh Styles",
    desc: "Water-friendly, breathable flip-flops and home slides.",
    image: "/images/hero/slide-1-v3.png",
    accent: "#EBEBE3",
    href: "/products?category=Slippers",
    category: "Slippers & Flips",
  },
];

export default function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const active = HERO_SLIDES[currentSlide];

  return (
    <section className="pt-24 sm:pt-28 pb-12 bg-background relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Asymmetric Hero Grid Matching Reference Image */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          
          {/* Main Hero Card (Large Left Panel - 8 cols on desktop) */}
          <div className="lg:col-span-8 bg-[#EFECE6] dark:bg-[#1C1B1A] border border-border/80 rounded-3xl p-6 sm:p-8 lg:p-12 relative overflow-hidden flex flex-col justify-between min-h-[460px] sm:min-h-[500px] lg:min-h-[520px] group">
            
            {/* Top Text Content */}
            <div className="relative z-10 max-w-sm sm:max-w-md space-y-2.5 sm:space-y-4">
              <span className="text-[11px] sm:text-xs font-bold tracking-[0.2em] uppercase text-muted-foreground block">
                {active.tagline}
              </span>
              
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35 }}
                >
                  <h1 className="font-serif font-bold text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-foreground tracking-tight leading-[1.1]">
                    {active.title1} <br />
                    <span className="italic font-normal">{active.title2}</span>
                  </h1>
                </motion.div>
              </AnimatePresence>

              <p className="text-xs sm:text-sm md:text-base text-muted-foreground font-sans font-medium leading-relaxed pt-0.5">
                {active.desc}
              </p>

              <div className="pt-2 sm:pt-4">
                <Link
                  href={active.href}
                  className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-foreground text-background hover:bg-foreground/85 font-semibold text-xs sm:text-sm tracking-wider uppercase transition-all duration-300 shadow-md hover:translate-x-0.5 active:scale-95"
                >
                  <span>Shop Now</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Dominant Footwear Imagery (Responsive: Dedicated Showcase on Mobile, Floating Asymmetric on Desktop) */}
            <div className="relative lg:absolute w-full h-48 sm:h-56 md:h-64 lg:w-[48%] lg:h-[82%] lg:right-3 lg:bottom-3 xl:right-6 xl:bottom-5 my-4 lg:my-0 flex items-center justify-center lg:justify-end pointer-events-none select-none z-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, scale: 0.94, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -10 }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                  className="w-full h-full relative"
                >
                  <Image
                    src={active.image}
                    alt={`${active.title1} ${active.title2}`}
                    fill
                    priority
                    sizes="(max-width: 640px) 90vw, (max-width: 1024px) 60vw, 42vw"
                    className="object-contain object-center lg:object-bottom-right drop-shadow-[0_12px_24px_rgba(0,0,0,0.12)] dark:drop-shadow-[0_15px_30px_rgba(0,0,0,0.45)]"
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Slide Indicators on bottom left */}
            <div className="relative z-20 flex items-center gap-2 pt-2 sm:pt-4 lg:pt-0">
              {HERO_SLIDES.map((slide, i) => (
                <button
                  key={slide.id}
                  onClick={() => setCurrentSlide(i)}
                  className={`h-1.5 transition-all duration-300 rounded-full cursor-pointer ${
                    currentSlide === i
                      ? "w-8 bg-foreground"
                      : "w-2 bg-foreground/25 hover:bg-foreground/50"
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Supporting Panels (Right Column - 4 cols on desktop) */}
          <div className="lg:col-span-4 flex flex-col gap-5 sm:gap-6">
            
            {/* Top Supporting Card: "For Every Occasion" */}
            <Link
              href="/products?category=Sandals"
              className="flex-1 bg-[#E8E2D6] dark:bg-[#201F1D] border border-border/80 rounded-3xl p-6 sm:p-7 relative overflow-hidden flex flex-col justify-between group min-h-[200px] sm:min-h-[220px] transition-all duration-300 hover:border-foreground/20 hover:shadow-sm"
            >
              <div className="relative z-10 space-y-1 max-w-[58%] sm:max-w-[60%]">
                <span className="text-[10px] sm:text-xs font-serif italic text-muted-foreground block">
                  More than just Footwear
                </span>
                <h3 className="font-serif font-bold text-xl sm:text-2xl text-foreground tracking-tight leading-tight">
                  For Every Occasion
                </h3>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground pt-2 group-hover:translate-x-1 transition-transform">
                  Shop Men <ArrowRight className="h-3 w-3" />
                </span>
              </div>

              {/* Product Photo */}
              <div className="absolute right-2 bottom-2 sm:right-3 sm:bottom-3 w-[46%] sm:w-[48%] h-[78%] pointer-events-none">
                <Image
                  src="/images/hero/amico-roman-brown-sandal-hero-transparent.png"
                  alt="Men's Formal & Casual Sandals"
                  fill
                  sizes="200px"
                  className="object-contain object-bottom-right group-hover:scale-105 transition-transform duration-500 drop-shadow-md"
                />
              </div>
            </Link>

            {/* Bottom Supporting Card: "Move in Style" */}
            <Link
              href="/products?category=Slippers"
              className="flex-1 bg-[#EDE5DD] dark:bg-[#22211F] border border-border/80 rounded-3xl p-6 sm:p-7 relative overflow-hidden flex flex-col justify-between group min-h-[200px] sm:min-h-[220px] transition-all duration-300 hover:border-foreground/20 hover:shadow-sm"
            >
              <div className="relative z-10 space-y-1 max-w-[58%] sm:max-w-[60%]">
                <span className="text-[10px] sm:text-xs font-serif italic text-muted-foreground block">
                  All-Day Ease
                </span>
                <h3 className="font-serif font-bold text-xl sm:text-2xl text-foreground tracking-tight leading-tight">
                  Move in Style
                </h3>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground pt-2 group-hover:translate-x-1 transition-transform">
                  Shop Slippers <ArrowRight className="h-3 w-3" />
                </span>
              </div>

              {/* Product Photo */}
              <div className="absolute right-2 bottom-2 sm:right-3 sm:bottom-3 w-[46%] sm:w-[48%] h-[78%] pointer-events-none">
                <Image
                  src="/images/hero/stanfield-eva-flip-flop-black-hero-transparent.png"
                  alt="Lightweight Comfort Slippers"
                  fill
                  sizes="200px"
                  className="object-contain object-bottom-right group-hover:scale-105 transition-transform duration-500 drop-shadow-md"
                />
              </div>
            </Link>

          </div>

        </div>

        {/* Trust Indicators Bar Directly Under Hero (Exact Reference Layout) */}
        <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-y border-border/80 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0 text-foreground border border-border/60">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-foreground">Wide Collection</h4>
              <p className="text-[11px] text-muted-foreground">Curated Men&apos;s Footwear</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0 text-foreground border border-border/60">
              <Award className="h-4.5 w-4.5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-foreground">Quality & Comfort</h4>
              <p className="text-[11px] text-muted-foreground">You Can Trust</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0 text-foreground border border-border/60">
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-foreground">Trendy Designs</h4>
              <p className="text-[11px] text-muted-foreground">For Every Occasion</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0 text-foreground border border-border/60">
              <MessageCircle className="h-4.5 w-4.5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-foreground">Direct Assistance</h4>
              <p className="text-[11px] text-muted-foreground">WhatsApp & In-Store</p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
