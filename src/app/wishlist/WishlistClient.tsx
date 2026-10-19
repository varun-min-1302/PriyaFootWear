"use client";

import { useEffect, useState } from "react";
import { useCustomerExperience } from "@/context/CustomerExperienceContext";
import { createClient } from "@/lib/supabase/client";
import { Product } from "@/types/product";
import ProductCard from "@/components/ProductCard";
import { Heart, Loader2, ArrowLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

export default function WishlistClient() {
  const { wishlist } = useCustomerExperience();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadWishlist() {
      if (wishlist.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .in("id", wishlist);

        if (!error && data) {
          const formatted: Product[] = data.map((row) => ({
            id: row.id,
            name: row.name,
            slug: row.slug,
            description: row.description,
            price: Number(row.price),
            category: row.category as any,
            sizes: row.sizes || [],
            colors: row.colors || [],
            images: row.images || [],
            material: row.material,
            featured: row.featured,
            newArrival: row.newArrival,
            original_price: row.original_price ? Number(row.original_price) : undefined,
            enquiry_count: row.enquiry_count,
            share_count: row.share_count,
            view_count: row.view_count,
            status: row.status as any,
            createdAt: row.createdAt || row.created_at,
          }));
          setProducts(formatted);
        }
      } catch (e) {
        console.error("Failed to load wishlist products", e);
      } finally {
        setLoading(false);
      }
    }
    loadWishlist();
  }, [wishlist]);

  return (
    <div className="pt-24 pb-20 flex-1 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium mb-6">
          <Link href="/" className="hover:text-foreground transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground font-semibold">Wishlist</span>
        </nav>

        {/* Header */}
        <div className="flex items-center justify-between pb-6 mb-8 border-b border-border/70">
          <div>
            <h1 className="font-serif font-bold text-3xl sm:text-4xl text-foreground tracking-tight">
              Wishlist {products.length > 0 && `(${products.length})`}
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Your saved favorite footwear. Inquire anytime via WhatsApp.
            </p>
          </div>

          <Link
            href="/products"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-foreground hover:text-accent transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Continue Browsing</span>
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-card rounded-3xl border border-border/70 p-8 max-w-md mx-auto space-y-4">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto text-muted-foreground">
              <Heart className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <h2 className="font-serif font-bold text-xl text-foreground">Your wishlist is empty</h2>
              <p className="text-xs text-muted-foreground">Tap the heart icon on any shoe to save it here for later.</p>
            </div>
            <div className="pt-2">
              <Link 
                href="/products"
                className="inline-flex items-center justify-center px-7 py-3 rounded-full bg-foreground text-background text-xs font-semibold uppercase tracking-wider hover:bg-foreground/85 transition-all shadow-xs"
              >
                Explore Footwear
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
