"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Phone, MapPin, Clock, MessageSquare, Send, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

// Zod Validation Schema for Contact Form (Indian standard 10-digit mobile)
const contactSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, { message: "Please enter a valid 10-digit mobile number" }),
  message: z.string().min(10, { message: "Message must be at least 10 characters" }),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [whatsappHref, setWhatsappHref] = useState("https://wa.me/918374284265");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      phone: "",
      message: "",
    },
  });

  const onSubmit = async (data: ContactFormValues) => {
    const formattedMessage = `Hi Priya Foot Wear,\n\nName: ${data.name.trim()}\nPhone: ${data.phone.trim()}\nInquiry: ${data.message.trim()}`;
    const targetUrl = `https://wa.me/918374284265?text=${encodeURIComponent(formattedMessage)}`;
    setWhatsappHref(targetUrl);

    if (typeof window !== "undefined") {
      window.open(targetUrl, "_blank", "noopener,noreferrer");
    }

    setIsSubmitted(true);
    reset();
  };

  return (
    <div className="pt-24 flex-1 bg-background">
      {/* Page Header */}
      <section className="py-16 text-center max-w-3xl mx-auto px-4 space-y-3">
        <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-muted-foreground">
          Get in Touch
        </span>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold tracking-tight text-foreground">
          Contact Store
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xl mx-auto">
          Have questions about sizing, pricing, or shipping? Fill out the contact form below, or click to chat with our footwear specialists directly via WhatsApp.
        </p>
      </section>

      {/* Main Form and Info Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        
        {/* Left Column: Zod-validated Form (7 cols) */}
        <div className="lg:col-span-7 bg-card border border-border/80 p-7 sm:p-9 rounded-2xl relative overflow-hidden shadow-xs">
          {/* Success Overlay */}
          {isSubmitted && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 bg-card/95 backdrop-blur-sm z-15 flex flex-col items-center justify-center p-6 text-center space-y-4"
            >
              <div className="w-12 h-12 rounded-full bg-[#EAF5EC] text-[#2E7D32] flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-serif font-bold text-lg text-foreground">WhatsApp Inquiry Ready</h3>
                <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                  Your message has been prepared for our store specialists on WhatsApp. Click below if the chat window did not open automatically.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-6 rounded-xl bg-emerald-600 text-white font-semibold text-xs uppercase tracking-wider hover:bg-emerald-500 transition-colors"
                >
                  Open WhatsApp Chat
                </a>
                <button
                  onClick={() => setIsSubmitted(false)}
                  className="py-2.5 px-6 rounded-xl bg-foreground text-background font-semibold text-xs uppercase tracking-wider cursor-pointer"
                >
                  Send New Message
                </button>
              </div>
            </motion.div>
          )}

          <h2 className="font-serif font-bold text-xl text-foreground mb-6">
            Send Us an Inquiry
          </h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Name Input */}
            <div className="space-y-1.5">
              <label htmlFor="name" className="text-xs uppercase tracking-wider text-muted-foreground font-semibold block">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                placeholder="e.g., Rohan Malhotra"
                {...register("name")}
                className={`w-full px-4 py-3 bg-secondary/40 border ${
                  errors.name ? "border-red-500 focus:ring-red-500/20 focus:border-red-500" : "border-border focus:border-foreground focus:ring-1 focus:ring-foreground"
                } rounded-xl text-sm transition-all outline-none font-medium text-foreground`}
              />
              {errors.name && (
                <p className="text-xs text-red-500 font-semibold">{errors.name.message}</p>
              )}
            </div>

            {/* Phone Input */}
            <div className="space-y-1.5">
              <label htmlFor="phone" className="text-xs uppercase tracking-wider text-muted-foreground font-semibold block">
                Mobile Number (10 Digits)
              </label>
              <input
                id="phone"
                type="tel"
                placeholder="e.g., 9876543210"
                {...register("phone")}
                className={`w-full px-4 py-3 bg-secondary/40 border ${
                  errors.phone ? "border-red-500 focus:ring-red-500/20 focus:border-red-500" : "border-border focus:border-foreground focus:ring-1 focus:ring-foreground"
                } rounded-xl text-sm transition-all outline-none font-medium text-foreground`}
              />
              {errors.phone && (
                <p className="text-xs text-red-500 font-semibold">{errors.phone.message}</p>
              )}
            </div>

            {/* Message Input */}
            <div className="space-y-1.5">
              <label htmlFor="message" className="text-xs uppercase tracking-wider text-muted-foreground font-semibold block">
                Message / Footwear Requirements
              </label>
              <textarea
                id="message"
                rows={5}
                placeholder="Detail what type of shoes, size, or color you are looking for..."
                {...register("message")}
                className={`w-full px-4 py-3 bg-secondary/40 border ${
                  errors.message ? "border-red-500 focus:ring-red-500/20 focus:border-red-500" : "border-border focus:border-foreground focus:ring-1 focus:ring-foreground"
                } rounded-xl text-sm transition-all outline-none resize-none font-medium text-foreground`}
              />
              {errors.message && (
                <p className="text-xs text-red-500 font-semibold">{errors.message.message}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center justify-center gap-2.5 w-full py-4 rounded-xl bg-foreground text-background font-semibold text-xs uppercase tracking-wider hover:bg-foreground/90 disabled:opacity-50 transition-all duration-200 shadow-xs cursor-pointer active:scale-[0.99]"
            >
              {isSubmitting ? (
                <span>Submitting Inquiry...</span>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send Inquiry
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Contact Cards & Map (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Quick Info Grid */}
          <div className="p-7 sm:p-8 rounded-2xl bg-card border border-border/80 space-y-6 shadow-xs">
            <h3 className="font-serif font-bold text-lg text-foreground border-b border-border/60 pb-4">
              Direct Contact
            </h3>
            
            <ul className="space-y-5 text-sm">
              <li className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-secondary text-foreground shrink-0">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">Priya Foot Wear</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                    Shop # 02, Jeep Stand,<br />
                    Opposite Gandhi Ganj, Beside Nerolac Paint Shop,<br />
                    Bhainsa, Telangana - 504103, India
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-secondary text-foreground shrink-0">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">WhatsApp Chat</h4>
                  <a
                    href="https://wa.me/918374284265"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#2E7D32] hover:underline font-semibold block mt-1"
                  >
                    +91 83742 84265 (Click to chat)
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-secondary text-foreground shrink-0">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">Phone Hotline</h4>
                  <a href="tel:+918374284265" className="text-xs text-muted-foreground hover:text-foreground font-semibold block mt-1">
                    +91 83742 84265 (Mon - Sat)
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-secondary text-foreground shrink-0">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">Showroom Hours</h4>
                  <div className="text-xs text-muted-foreground leading-relaxed mt-1 space-y-0.5">
                    <p className="font-semibold text-foreground">Mon - Sat: 10:00 AM - 08:30 PM</p>
                    <p>Sunday: Closed</p>
                  </div>
                </div>
              </li>
            </ul>
          </div>

          {/* Styled Google Maps iframe & Directions */}
          <div className="rounded-2xl border border-border/80 overflow-hidden relative shadow-xs bg-card flex flex-col">
            <div className="h-[220px] w-full">
              <iframe
                src="https://maps.google.com/maps?q=Jeep+Stand,+Opposite+Gandhi+Ganj,+Bhainsa,+Telangana+504103&t=&z=16&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0, filter: "grayscale(0.8) contrast(1.1) opacity(0.9)" }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Priya Foot Wear Showroom Google Map Location"
              />
            </div>
            <div className="p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border/60">
              <div>
                <h4 className="font-bold text-sm text-foreground">Priya Foot Wear</h4>
                <p className="text-xs text-muted-foreground mt-0.5">Shop # 02, Jeep Stand, Bhainsa, TS</p>
              </div>
              <a
                href="https://www.google.com/maps/dir/?api=1&destination=Jeep+Stand,+Opposite+Gandhi+Ganj,+Bhainsa,+Telangana+504103"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-foreground text-background font-semibold text-xs uppercase tracking-wider hover:bg-foreground/90 transition-all w-full sm:w-auto text-center shadow-xs cursor-pointer active:scale-95"
              >
                <MapPin className="h-4 w-4" />
                Get Directions
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
