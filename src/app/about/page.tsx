"use client";

import Image from "next/image";
import Link from "next/link";
import { Compass, Sparkles, Award, HeartHandshake, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function AboutPage() {
  const values = [
    {
      icon: Award,
      title: "Master Craftsmanship",
      text: "Every item in our catalogue is sourced from workshops that follow traditional cordwaining techniques, ensuring stitch-perfect quality.",
    },
    {
      icon: HeartHandshake,
      title: "Walk-in Comfort",
      text: "We fit every shoe with orthotic cushions and breathable linings so that walking is a pleasure, not a chore.",
    },
    {
      icon: Compass,
      title: "Timeless Styling",
      text: "We balance heritage formal designs with modern athletic technology to bring you footwear that remains stylish for years.",
    },
  ];

  const galleryImages = [
    "/images/products/catwog-649-chappal-1.png",
    "/images/products/leefox-699-leefox-chappal-1.png",
    "/images/products/pcw-289-pcw-black-1.png",
    "/images/products/aerowalk-599-aerowalk-1.png",
  ];

  return (
    <div className="pt-24 flex-1 bg-background">
      {/* 1. Header Hero Banner */}
      <section className="relative py-24 sm:py-28 bg-[#171918] text-white overflow-hidden text-center">
        <div className="absolute inset-0 opacity-25">
          <Image
            src="https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=1600"
            alt="Leather Footwear Background"
            fill
            className="object-cover object-center"
            priority
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-background via-black/70 to-black/40" />
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-3">
          <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-neutral-300">
            Our Legacy
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold tracking-tight text-white leading-tight">
            About Priya Foot Wear
          </h1>
          <p className="text-xs sm:text-sm text-neutral-300 max-w-xl mx-auto font-sans leading-relaxed">
            Crafting premium men&apos;s footwear designs since 1998. We believe in providing comfort, durability, and style at unmatched prices.
          </p>
        </div>
      </section>

      {/* 2. Brand Story Narrative */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          {/* Image composition */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative aspect-square rounded-2xl overflow-hidden border border-border/80 bg-[#F1EFEA] group"
          >
            <Image
              src="https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&q=80&w=800"
              alt="Bespoke dress shoe crafting"
              fill
              className="object-cover object-center group-hover:scale-102 transition-transform duration-700"
            />
          </motion.div>

          {/* Narrative Content */}
          <div className="space-y-5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary border border-border">
              <Sparkles className="h-3 w-3 text-muted-foreground" />
              <span className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground">
                Our Narrative
              </span>
            </div>
            
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-foreground tracking-tight leading-tight">
              Walk With Confidence, <br />
              Step With Distinction.
            </h2>
            
            <div className="space-y-4 text-xs sm:text-sm text-muted-foreground leading-relaxed font-sans">
              <p>
                Priya Foot Wear began as a small boutique workshop with a singular goal: to create footwear that respects both the heritage of men&apos;s styling and the biological need for foot comfort. 
              </p>
              <p>
                Over the years, we have expanded our catalogue to cater to all walks of life—whether you need premium, mirror-shine Oxford dress shoes for your boardroom meetings, robust athletic trainers for trail running, or casual suede loaders for Sunday brunches.
              </p>
              <p>
                We bypass high-end distributor markups to bring you wholesale-quality footwear straight from the source. By publishing our catalog digitally, we enable local and national footwear enthusiasts to discover and order premium shoes with a simple WhatsApp inquiry.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Mission & Vision */}
      <section className="py-20 bg-secondary/40 border-y border-border/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Mission */}
          <div className="space-y-3">
            <span className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">01 / Our Mission</span>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-foreground tracking-tight">To Redefine Premium Quality</h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-sans font-medium">
              Our mission is to deliver high-character, durable footwear that provides complete structural support for feet, using genuine leathers and vulcanized materials. We aim to make luxury footwear affordable to everyday men without dilution of quality.
            </p>
          </div>

          {/* Vision */}
          <div className="space-y-3">
            <span className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">02 / Our Vision</span>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-foreground tracking-tight">Seamless Digital Cataloging</h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-sans font-medium">
              We envision building India&apos;s most client-centric digital catalog for men&apos;s footwear, bridging the gap between digital discovery and direct offline-retail inquiry. We aim to enable direct store consultations for size and fit in 3 clicks or less.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Values */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-muted-foreground">Core Values</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-foreground tracking-tight">The Principles We Stand By</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {values.map((v) => {
            const Icon = v.icon;
            return (
              <div key={v.title} className="p-6 sm:p-7 rounded-2xl bg-card border border-border/80 space-y-3.5 shadow-xs">
                <div className="p-3 rounded-xl bg-secondary text-foreground w-fit">
                  <Icon className="h-5 w-5" />
                </div>
                <h4 className="font-serif font-bold text-base text-foreground">{v.title}</h4>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{v.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Interactive Store Gallery */}
      <section className="py-20 bg-background border-t border-border/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-muted-foreground">Visual Tour</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-foreground tracking-tight">Boutique Store Gallery</h2>
            <p className="text-xs sm:text-sm text-muted-foreground">Take a peek inside our Bhainsa retail showroom, housing over 2,000+ distinct footwear fittings.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {galleryImages.map((src, idx) => (
              <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden bg-[#F1EFEA] border border-border/80 group shadow-xs">
                <Image
                  src={src}
                  alt={`Boutique showroom shoe display ${idx + 1}`}
                  fill
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 25vw, 300px"
                  className="object-contain object-center p-4 group-hover:scale-105 transition-transform duration-500 ease-out"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CTA */}
      <section className="py-20 max-w-4xl mx-auto px-4 text-center space-y-6">
        <h3 className="text-3xl sm:text-4xl font-serif font-bold text-foreground tracking-tight">Ready to Find Your Shoes?</h3>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
          Explore our collection and find the style that fits you. Contact our store on WhatsApp for direct purchase and size inquiries.
        </p>
        <div className="pt-2">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-foreground text-background hover:bg-foreground/90 font-semibold text-xs uppercase tracking-wider transition-all shadow-xs"
          >
            <span>View Product Collection</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
