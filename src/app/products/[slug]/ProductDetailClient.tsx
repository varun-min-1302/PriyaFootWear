"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import ProductCard from "@/components/ProductCard";
import { MessageSquare, PhoneCall, ChevronRight, Check, ZoomIn, Share2, Heart, Scale, ShieldCheck, Truck, RefreshCw, ChevronLeft } from "lucide-react";
import { Product } from "@/types/product";
import { useCustomerExperience } from "@/context/CustomerExperienceContext";
import { recordProductView, recordProductShare, recordProductEnquiry } from "@/app/actions/productActions";

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
}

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

export default function ProductDetailClient({ product, relatedProducts }: ProductDetailClientProps) {
  const [selectedSize, setSelectedSize] = useState<string>(() => product.sizes?.[0] || "");
  const [selectedColor, setSelectedColor] = useState<string>(() => product.colors?.[0] || "");
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<"description" | "specifications" | "sizing">("description");
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  const [zoomStyle, setZoomStyle] = useState<{ transform: string; transformOrigin: string }>({
    transform: "scale(1)",
    transformOrigin: "center",
  });

  const { toggleWishlist, isInWishlist, toggleCompare, isInCompare, addRecentlyViewed } = useCustomerExperience();
  const isWishlisted = isInWishlist(product.id);
  const isCompared = isInCompare(product.id);

  // Track recently viewed and analytics on mount
  useEffect(() => {
    if (product) {
      addRecentlyViewed(product.id);
      recordProductView(product.id).catch(console.error);
    }
  }, [product, addRecentlyViewed]);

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
  const inquiryText = `Hi Priya Foot Wear,\n\nI am interested in:\nProduct Name: ${product.name}\nProduct ID: ${product.id}\nSize: ${selectedSize || "Standard"}\nColor: ${selectedColor || "Standard"}\nLink: ${productLink}\n\nPlease share availability.`;
  const whatsappUrl = `https://wa.me/918374284265?text=${encodeURIComponent(inquiryText)}`;

  const handleShare = async () => {
    const shareData = {
      title: product.name,
      text: `Check out ${product.name} from Priya Footwear`,
      url: productLink,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        await recordProductShare(product.id);
      } catch {}
    } else {
      navigator.clipboard.writeText(productLink);
      await recordProductShare(product.id);
      alert("Link copied to clipboard!");
    }
  };

  // Image zoom handler
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({
      transform: "scale(1.7)",
      transformOrigin: `${x}% ${y}%`,
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({
      transform: "scale(1)",
      transformOrigin: "center",
    });
  };

  const handlePrevImage = () => {
    if (product.images.length > 1) {
      setActiveImageIndex((prev) => (prev - 1 + product.images.length) % product.images.length);
    }
  };

  const handleNextImage = () => {
    if (product.images.length > 1) {
      setActiveImageIndex((prev) => (prev + 1) % product.images.length);
    }
  };

  return (
    <div className="pt-24 pb-20 bg-background flex-1">
      
      {/* 1. Breadcrumb bar (Exact Reference) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 border-b border-border/70 text-xs flex items-center gap-1.5 text-muted-foreground font-medium">
        <Link href="/" className="hover:text-foreground transition-colors">
          Home
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/products" className="hover:text-foreground transition-colors">
          Men
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link
          href={`/products?category=${encodeURIComponent(product.category)}`}
          className="hover:text-foreground transition-colors"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground font-semibold truncate max-w-[200px] sm:max-w-none">
          {product.name}
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Image Gallery with Thumbnails & Zoom (7 cols on desktop) */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4 items-start">
            
            {/* Thumbnail Strip (Vertical on sm+, horizontal on mobile) */}
            {product.images && product.images.length > 1 && (
              <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-y-auto sm:max-h-[500px] w-full sm:w-20 shrink-0 pb-2 sm:pb-0">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-[#F3F0EA] dark:bg-[#1E1D1B] border transition-all shrink-0 cursor-pointer ${
                      activeImageIndex === idx
                        ? "border-foreground ring-1 ring-foreground"
                        : "border-border/80 hover:border-foreground/40 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`Thumbnail ${idx + 1}`}
                      fill
                      sizes="80px"
                      className="object-contain p-2"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Main Image Viewport with Zoom */}
            <div className="flex-1 w-full relative">
              <div
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className="relative aspect-square bg-[#F3F0EA] dark:bg-[#1E1D1B] rounded-3xl border border-border/80 overflow-hidden cursor-crosshair group shadow-xs"
              >
                {/* Wishlist Button in Top Right */}
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 dark:bg-black/70 backdrop-blur-xs flex items-center justify-center transition-transform hover:scale-110 active:scale-95 shadow-xs cursor-pointer ${
                    isWishlisted ? "text-red-500 fill-red-500" : "text-foreground hover:text-red-500"
                  }`}
                  aria-label="Wishlist"
                >
                  <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
                </button>

                {/* Arrow navigation for multi-image */}
                {product.images && product.images.length > 1 && (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePrevImage();
                      }}
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/80 dark:bg-black/60 flex items-center justify-center text-foreground hover:bg-white transition-all shadow-xs"
                      aria-label="Previous Image"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNextImage();
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/80 dark:bg-black/60 flex items-center justify-center text-foreground hover:bg-white transition-all shadow-xs"
                      aria-label="Next Image"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}

                {/* Tap to zoom hint */}
                <div className="absolute bottom-4 left-4 z-10 pointer-events-none flex items-center gap-1.5 bg-background/80 backdrop-blur-xs text-muted-foreground px-3 py-1 rounded-full text-[10px] font-semibold group-hover:opacity-0 transition-opacity">
                  <ZoomIn className="h-3 w-3" />
                  <span>Hover to zoom</span>
                </div>

                {/* Primary Image */}
                <Image
                  src={product.images[activeImageIndex] || product.images[0] || "/images/hero/slide-1-v3.png"}
                  alt={product.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 650px"
                  className="object-contain p-6 sm:p-8 transition-transform duration-200"
                  style={zoomStyle}
                  priority
                />
              </div>
            </div>

          </div>

          {/* Right Column: Product Info & Actions (5 cols on desktop) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Status & Title */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EAF5EC] text-[#2E7D32] dark:bg-emerald-950/60 dark:text-emerald-400">
                  In Stock
                </span>
                <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">
                  {product.category}
                </span>
              </div>

              <h1 className="font-serif font-bold text-2xl sm:text-3xl md:text-4xl text-foreground tracking-tight leading-tight">
                {product.name}
              </h1>

              {product.material && (
                <p className="text-xs text-muted-foreground">
                  Material: <span className="font-semibold text-foreground">{product.material}</span>
                </p>
              )}
            </div>

            {/* Price Line (Exact Reference Format) */}
            <div className="space-y-1 pb-4 border-b border-border/70">
              <div className="flex items-baseline flex-wrap gap-2.5">
                <span className="font-sans font-bold text-2xl sm:text-3xl text-foreground tracking-tight">
                  {formattedPrice}
                </span>

                {formattedOriginalPrice && (
                  <del className="text-sm text-muted-foreground font-medium line-through">
                    {formattedOriginalPrice}
                  </del>
                )}

                {discountPercent !== null && (
                  <span className="px-2 py-0.5 rounded text-xs font-bold bg-[#EAF5EC] text-[#2E7D32] dark:bg-emerald-950/60 dark:text-emerald-400">
                    {discountPercent}% OFF
                  </span>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">
                Inclusive of all taxes
              </p>
            </div>

            {/* Color Selection with Live Color Label */}
            {product.colors && product.colors.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-xs text-foreground font-medium">
                  Color: <span className="font-bold">{selectedColor || product.colors[0]}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  {product.colors.map((color) => {
                    const isSelected = selectedColor === color;
                    const hex = COLOR_MAP[color.toLowerCase()] || "#A1A1AA";
                    return (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`w-7 h-7 rounded-full border transition-all relative flex items-center justify-center cursor-pointer ${
                          isSelected
                            ? "ring-2 ring-foreground ring-offset-2 ring-offset-background scale-110"
                            : "border-border/60 hover:scale-105"
                        }`}
                        style={{ backgroundColor: hex }}
                        title={color}
                        aria-label={color}
                      >
                        {isSelected && (
                          <Check
                            className={`h-3.5 w-3.5 ${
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
            )}

            {/* Size Selection with Size Guide Trigger */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-foreground font-medium">
                    Size: <span className="font-bold">UK {selectedSize}</span>
                  </span>
                  <button
                    onClick={() => setShowSizeGuide(!showSizeGuide)}
                    className="text-xs text-muted-foreground hover:text-foreground underline cursor-pointer"
                  >
                    Size Guide
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`w-11 h-10 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-foreground text-background border-foreground shadow-xs scale-105"
                            : "border-border/80 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>

                {/* Inline Size Guide Modal / Panel */}
                {showSizeGuide && (
                  <div className="p-3.5 rounded-2xl bg-secondary/60 border border-border/80 text-xs space-y-2 animate-in fade-in">
                    <div className="flex items-center justify-between font-bold text-foreground">
                      <span>Standard Men&apos;s UK Size Guide</span>
                      <button onClick={() => setShowSizeGuide(false)} className="text-muted-foreground hover:text-foreground">
                        ✕
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-[11px] text-muted-foreground text-center">
                      <div className="p-1 bg-card rounded">UK 6 = 24.5 cm</div>
                      <div className="p-1 bg-card rounded">UK 7 = 25.4 cm</div>
                      <div className="p-1 bg-card rounded">UK 8 = 26.2 cm</div>
                      <div className="p-1 bg-card rounded">UK 9 = 27.1 cm</div>
                      <div className="p-1 bg-card rounded">UK 10 = 27.9 cm</div>
                      <div className="p-1 bg-card rounded">UK 11 = 28.8 cm</div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Primary Action Buttons (WhatsApp Inquiries) */}
            <div className="pt-3 space-y-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => recordProductEnquiry(product.id).catch(console.error)}
                className="w-full flex items-center justify-center gap-2.5 py-4 px-6 rounded-full bg-foreground hover:bg-foreground/85 text-background font-semibold text-xs uppercase tracking-wider transition-all duration-300 shadow-sm active:scale-95"
              >
                <MessageSquare className="h-4 w-4 text-background" />
                <span>Enquire on WhatsApp</span>
              </a>

              <div className="flex items-center gap-2.5">
                <a
                  href="tel:+918374284265"
                  className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-full border border-border/80 hover:bg-secondary text-foreground font-semibold text-xs uppercase tracking-wider transition-all"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  <span>Call Store</span>
                </a>

                <button
                  onClick={() => toggleCompare(product.id)}
                  className={`p-3 rounded-full border transition-all ${
                    isCompared
                      ? "bg-foreground text-background border-foreground"
                      : "border-border/80 hover:bg-secondary text-muted-foreground hover:text-foreground"
                  }`}
                  title="Compare"
                  aria-label="Compare"
                >
                  <Scale className="h-4 w-4" />
                </button>

                <button
                  onClick={handleShare}
                  className="p-3 rounded-full border border-border/80 hover:bg-secondary text-muted-foreground hover:text-foreground transition-all"
                  title="Share"
                  aria-label="Share"
                >
                  <Share2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Trust Badges (Exact Reference Look) */}
            <div className="pt-4 border-t border-border/70 grid grid-cols-3 gap-3 text-center">
              <div className="space-y-1">
                <Truck className="h-4 w-4 mx-auto text-muted-foreground" />
                <span className="text-[10px] font-semibold text-foreground block">Fast Dispatch</span>
                <span className="text-[9px] text-muted-foreground block">From Bhainsa Store</span>
              </div>
              <div className="space-y-1">
                <RefreshCw className="h-4 w-4 mx-auto text-muted-foreground" />
                <span className="text-[10px] font-semibold text-foreground block">Fit Guarantee</span>
                <span className="text-[9px] text-muted-foreground block">Size assistance</span>
              </div>
              <div className="space-y-1">
                <ShieldCheck className="h-4 w-4 mx-auto text-muted-foreground" />
                <span className="text-[10px] font-semibold text-foreground block">100% Genuine</span>
                <span className="text-[9px] text-muted-foreground block">Quality tested</span>
              </div>
            </div>

          </div>

        </div>

        {/* Tabbed Details: Description, Specifications, Care (Exact Reference Layout) */}
        <div className="mt-16 pt-10 border-t border-border/70">
          <div className="flex items-center gap-8 border-b border-border/70 pb-3">
            <button
              onClick={() => setActiveTab("description")}
              className={`text-sm tracking-wide font-medium relative pb-3 transition-colors ${
                activeTab === "description"
                  ? "text-foreground font-bold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Description
              {activeTab === "description" && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-foreground rounded-full" />
              )}
            </button>

            <button
              onClick={() => setActiveTab("specifications")}
              className={`text-sm tracking-wide font-medium relative pb-3 transition-colors ${
                activeTab === "specifications"
                  ? "text-foreground font-bold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Specifications
              {activeTab === "specifications" && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-foreground rounded-full" />
              )}
            </button>

            <button
              onClick={() => setActiveTab("sizing")}
              className={`text-sm tracking-wide font-medium relative pb-3 transition-colors ${
                activeTab === "sizing"
                  ? "text-foreground font-bold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Fitting & Care
              {activeTab === "sizing" && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-foreground rounded-full" />
              )}
            </button>
          </div>

          <div className="pt-6 max-w-3xl">
            {activeTab === "description" && (
              <p className="text-sm text-muted-foreground font-sans leading-relaxed">
                {product.description || "Designed for premium everyday wear with durable construction and ergonomic support. Contact our footwear specialists via WhatsApp for sizing confirmation and direct shipping."}
              </p>
            )}

            {activeTab === "specifications" && (
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-secondary/50 rounded-xl">
                  <span className="text-muted-foreground block">Category</span>
                  <span className="font-semibold text-foreground">{product.category}</span>
                </div>
                <div className="p-3 bg-secondary/50 rounded-xl">
                  <span className="text-muted-foreground block">Material</span>
                  <span className="font-semibold text-foreground">{product.material || "Synthetic / Leather / EVA"}</span>
                </div>
                <div className="p-3 bg-secondary/50 rounded-xl">
                  <span className="text-muted-foreground block">Available Sizes</span>
                  <span className="font-semibold text-foreground">{product.sizes?.join(", ") || "Standard Sizes"}</span>
                </div>
                <div className="p-3 bg-secondary/50 rounded-xl">
                  <span className="text-muted-foreground block">Stock Status</span>
                  <span className="font-semibold text-foreground">Available at Store</span>
                </div>
              </div>
            )}

            {activeTab === "sizing" && (
              <div className="text-xs text-muted-foreground space-y-2 leading-relaxed">
                <p>• Standard Indian/UK footwear sizing. Order your usual dress or casual shoe size.</p>
                <p>• To clean: Wipe gently with a soft damp cloth. Avoid harsh machine washing for extended sole longevity.</p>
                <p>• Need exact sole measurements? Message our staff on WhatsApp with your foot length in centimeters.</p>
              </div>
            )}
          </div>
        </div>

        {/* Related Collections Section */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 pt-12 border-t border-border/70 space-y-8">
            <div>
              <h2 className="font-serif font-bold text-2xl sm:text-3xl text-foreground tracking-tight">
                Related Collections
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                More footwear in {product.category}
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
