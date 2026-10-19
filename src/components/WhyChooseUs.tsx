"use client";

import { Award, HeartHandshake, BadgePercent, Zap } from "lucide-react";
import { motion } from "framer-motion";

const benefits = [
  {
    icon: Award,
    title: "Premium Quality",
    description: "Crafted from hand-selected full-grain leathers, durable vulcanized soles, and robust stitching meant to withstand the test of time.",
  },
  {
    icon: HeartHandshake,
    title: "Comfortable Fit",
    description: "Engineered with orthotic cushioned insoles, padded collars, and breathable linings to keep your feet relaxed and fatigue-free all day.",
  },
  {
    icon: BadgePercent,
    title: "Affordable Pricing",
    description: "Experience premium, designer-grade footwear craftsmanship without the markup. True luxury made accessible to everyone.",
  },
  {
    icon: Zap,
    title: "Latest Designs",
    description: "Stay ahead of the curve. Our collection is continuously updated with modern trends, classic silhouettes, and athletic tech.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="py-20 bg-background border-t border-border/60 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-muted-foreground">
            Our Commitment
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-foreground tracking-tight">
            Why Choose Priya Foot Wear?
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            For decades, we&apos;ve focused on delivering an elite walking experience. We believe premium footwear shouldn&apos;t just look luxury; it must feel it.
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((benefit, idx) => {
            const IconComponent = benefit.icon;
            return (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="group p-6 sm:p-7 rounded-2xl bg-card border border-border/80 hover:border-border hover:shadow-xs transition-all duration-200 relative flex flex-col items-start"
              >
                {/* Icon Container */}
                <div className="p-3.5 rounded-xl bg-secondary text-foreground group-hover:bg-foreground group-hover:text-background transition-colors duration-200 mb-5 flex items-center justify-center">
                  <IconComponent className="h-5 w-5" />
                </div>

                <h3 className="font-serif font-bold text-base text-foreground mb-2">
                  {benefit.title}
                </h3>
                
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {benefit.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
