"use client";

import { Star, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

const testimonials = [
  {
    rating: 5,
    name: "Rohan Malhotra",
    location: "New Delhi",
    purchased: "Aurelius Oxford Dress Shoe",
    text: "Absolutely stunning dress shoes. The calfskin leather feels incredibly premium, and the cushioning is better than shoes that cost twice as much. Contacted the store on WhatsApp, they helped me pick the right size, and shipped it to me the same day.",
  },
  {
    rating: 5,
    name: "Vikram Sen",
    location: "Mumbai",
    purchased: "Vantage Leather Sneaker",
    text: "Perfect casual shoe for daily wear. Clean, minimalist, and goes with everything from chinos to jeans. The leather is super soft right out of the box with zero blisters. The store staff was very responsive on WhatsApp.",
  },
  {
    rating: 5,
    name: "Amit Thapa",
    location: "Bangalore",
    purchased: "Apex Aero Runner",
    text: "Excellent running shoes! Extremely lightweight and responsive foam. The grip is perfect for both wet roads and trail jogging. The checkout inquiry was very fast. I highly recommend Priya Foot Wear for their quality catalog.",
  },
];

export default function Testimonials() {
  return (
    <section className="py-20 bg-background border-t border-border/60 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-muted-foreground">
            Client Stories
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-foreground tracking-tight">
            Loved By Our Customers
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Don&apos;t just take our word for it. Here is what gentlemen across the country are saying about our leather quality, fitting, and service.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((test, idx) => (
            <motion.div
              key={test.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="p-6 sm:p-7 rounded-2xl bg-card border border-border/80 shadow-xs flex flex-col justify-between"
            >
              <div className="space-y-3.5">
                {/* Star rating */}
                <div className="flex gap-0.5 text-foreground">
                  {[...Array(test.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                
                {/* Review Text */}
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed italic">
                  &ldquo;{test.text}&rdquo;
                </p>
              </div>

              {/* Reviewer Details */}
              <div className="mt-6 pt-5 border-t border-border/60 flex items-center justify-between">
                <div>
                  <h4 className="font-serif font-bold text-sm text-foreground">
                    {test.name}
                  </h4>
                  <p className="text-[11px] text-muted-foreground">
                    {test.location}
                  </p>
                </div>
                
                <div className="flex items-center gap-1 text-[11px] font-semibold text-[#2E7D32] bg-[#EAF5EC] px-2.5 py-1 rounded-full border border-[#2E7D32]/20">
                  <ShieldCheck className="h-3 w-3" />
                  Verified Buyer
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
