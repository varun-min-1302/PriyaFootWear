"use client";

import Link from "next/link";
import Image from "next/image";
import { MessageSquare, Heart, Share2, Scale } from "lucide-react";
import { Product } from "@/types/product";
import { motion } from "framer-motion";
import { useCustomerExperience } from "@/context/CustomerExperienceContext";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { toggleWishlist, isInWishlist, toggleCompare, isInCompare } = useCustomerExperience();
  const isWishlisted = isInWishlist(product.id);
  const isCompared = isInCompare(product.id);

  // Format price in Indian Rupees (INR)
  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(product.price);

  const formattedOriginalPrice = product.original_price
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(product.original_price)
    : null;

  const discountPercent =
    product.original_price && product.original_price > product.price
      ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
      : null;

  const origin = "https://priya-foot-wear.vercel.app";
  const productLink = `${origin}/products/${product.slug}`;
  const whatsappUrl = `https://wa.me/918374284265?text=${encodeURIComponent(
    `Hi Priya Foot Wear,\n\nI am interested in:\nProduct Name: ${product.name}\nProduct ID: ${product.id}\nLink: ${productLink}\n\nPlease share availability.`
  )}`;

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const shareData = {
      title: product.name,
      text: `Check out ${product.name} at Priya Foot Wear`,
      url: productLink,
    };

    if (navigator.share) {
      navigator.share(shareData).catch(() => {});
    } else {
      navigator.clipboard.writeText(productLink);
      alert("Link copied to clipboard!");
    }
  };

  const mainImage =
    product.images && product.images.length > 0
      ? product.images[0]
      : "/images/hero/slide-1-v3.png";

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-20px" }}
      transition={{ duration: 0.35 }}
      className="group relative flex flex-col bg-card rounded-2xl border border-border/70 hover:border-foreground/30 hover:shadow-md transition-all duration-300 h-full overflow-hidden"
    >
      {/* Product Image Container (Exact Reference Styling) */}
      <div className="relative aspect-square w-full bg-[#F3F0EA] dark:bg-[#1E1D1B] overflow-hidden p-3 sm:p-4">
        
        {/* Badges (Top Left) */}
        <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-10 flex flex-col gap-1 pointer-events-none">
          {product.newArrival && (
            <span className="px-2 sm:px-2.5 py-0.5 text-[9px] sm:text-[10px] font-bold tracking-wider uppercase bg-foreground text-background rounded-full shadow-xs">
              New
            </span>
          )}
          {product.featured && !product.newArrival && (
            <span className="px-2 sm:px-2.5 py-0.5 text-[9px] sm:text-[10px] font-bold tracking-wider uppercase bg-foreground text-background rounded-full shadow-xs">
              Featured
            </span>
          )}
        </div>

        {/* Action Controls (Top Right: Wishlist & Quick Compare) */}
        <div className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-10 flex items-center gap-1.5">
          {/* Wishlist Button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 dark:bg-black/70 backdrop-blur-xs flex items-center justify-center transition-transform hover:scale-110 active:scale-95 shadow-xs cursor-pointer ${
              isWishlisted ? "text-red-500 fill-red-500" : "text-foreground/80 hover:text-red-500"
            }`}
            aria-label="Save to Wishlist"
          >
            <Heart className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${isWishlisted ? "fill-current" : ""}`} />
          </button>

          {/* Quick Compare Button (Visible on sm+) */}
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleCompare(product.id);
            }}
            className={`hidden sm:flex w-8 h-8 rounded-full bg-white/90 dark:bg-black/70 backdrop-blur-xs items-center justify-center transition-transform hover:scale-110 active:scale-95 shadow-xs cursor-pointer ${
              isCompared ? "text-foreground fill-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
            aria-label="Compare"
          >
            <Scale className="h-4 w-4" />
          </button>
        </div>

        {/* Product Image */}
        <Link href={`/products/${product.slug}`} className="block w-full h-full relative">
          <Image
            src={mainImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-contain group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        </Link>
      </div>

      {/* Product Metadata & Actions */}
      <div className="p-3 sm:p-4 flex flex-col flex-grow justify-between gap-2.5">
        
        {/* Name and Category */}
        <div className="space-y-1">
          <span className="text-[10px] sm:text-[11px] font-medium uppercase tracking-wider text-muted-foreground block">
            {product.category}
          </span>
          <Link
            href={`/products/${product.slug}`}
            className="hover:text-foreground/75 transition-colors block"
          >
            <h3 className="font-sans font-semibold text-xs sm:text-sm text-foreground line-clamp-1 leading-snug">
              {product.name}
            </h3>
          </Link>
        </div>

        {/* Price & Discount Row (Exact Reference Look) */}
        <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5">
          <span className="font-sans font-bold text-sm sm:text-base text-foreground tracking-tight">
            {formattedPrice}
          </span>

          {formattedOriginalPrice && (
            <del className="text-[11px] sm:text-xs text-muted-foreground font-medium line-through">
              {formattedOriginalPrice}
            </del>
          )}

          {discountPercent !== null && (
            <span className="px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-bold bg-[#EAF5EC] text-[#2E7D32] dark:bg-emerald-950/60 dark:text-emerald-400">
              {discountPercent}% OFF
            </span>
          )}
        </div>

        {/* Available Sizes or Colors */}
        {product.sizes && product.sizes.length > 0 && (
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground pt-0.5">
            <span className="font-semibold text-foreground/70">Sizes:</span>
            <span>{product.sizes.slice(0, 4).join(", ")}</span>
            {product.sizes.length > 4 && <span>+{product.sizes.length - 4}</span>}
          </div>
        )}

        {/* WhatsApp Inquiry Button (Clean, Refined CTA) */}
        <div className="pt-1.5 flex items-center gap-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 sm:py-2.5 px-3 rounded-xl bg-foreground hover:bg-foreground/85 text-background font-semibold text-[10px] sm:text-xs uppercase tracking-wider transition-all duration-200 active:scale-95 shadow-xs"
          >
            <MessageSquare className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-background" />
            <span>Inquire</span>
          </a>

          <button
            onClick={handleShare}
            className="p-2 sm:p-2.5 rounded-xl border border-border/80 hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            aria-label="Share"
            title="Share Product"
          >
            <Share2 className="h-3.5 w-3.5" />
          </button>
        </div>

      </div>
    </motion.div>
  );
}
