"use client";

import { useEffect, useState } from "react";
import { useCustomerExperience } from "@/context/CustomerExperienceContext";
import { createClient } from "@/lib/supabase/client";
import { Product } from "@/types/product";
import { Loader2, ArrowLeftRight, X, ChevronRight, MessageSquare } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function CompareClient() {
  const { compareList, toggleCompare } = useCustomerExperience();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCompare() {
      if (compareList.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .in("id", compareList);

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
          const ordered = compareList
            .map((id) => formatted.find((p) => p.id === id))
            .filter(Boolean) as Product[];
          setProducts(ordered);
        }
      } catch (e) {
        console.error("Failed to load compare products", e);
      } finally {
        setLoading(false);
      }
    }
    loadCompare();
  }, [compareList]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="pt-24 pb-20 flex-1 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium mb-6">
          <Link href="/" className="hover:text-foreground transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground font-semibold">Compare</span>
        </nav>

        {/* Header */}
        <div className="flex items-center justify-between pb-6 mb-8 border-b border-border/70">
          <div>
            <h1 className="font-serif font-bold text-3xl sm:text-4xl text-foreground tracking-tight">
              Compare Products {products.length > 0 && `(${products.length})`}
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Compare footwear specifications and styling side-by-side.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-card rounded-3xl border border-border/70 p-8 max-w-md mx-auto space-y-4">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto text-muted-foreground">
              <ArrowLeftRight className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <h2 className="font-serif font-bold text-xl text-foreground">Nothing to compare</h2>
              <p className="text-xs text-muted-foreground">Add products to your compare list to examine them side-by-side.</p>
            </div>
            <div className="pt-2">
              <Link 
                href="/products"
                className="inline-flex items-center justify-center px-7 py-3 rounded-full bg-foreground text-background text-xs font-semibold uppercase tracking-wider hover:bg-foreground/85 transition-all shadow-xs"
              >
                Browse Products
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto pb-6">
            <div
              className="min-w-[700px] w-full grid bg-card rounded-3xl border border-border/70 overflow-hidden"
              style={{
                gridTemplateColumns: `minmax(140px, 1fr) repeat(${products.length}, minmax(220px, 1fr))`,
              }}
            >
              {/* Product Header */}
              <div className="font-bold text-xs uppercase tracking-wider text-muted-foreground p-5 border-b border-border/70 flex items-center bg-secondary/30">
                Product
              </div>
              {products.map((product) => {
                const whatsappUrl = `https://wa.me/918374284265?text=${encodeURIComponent(
                  `Hi Priya Foot Wear, I am inquiring about ${product.name} (ID: ${product.id}).`
                )}`;

                return (
                  <div key={product.id} className="p-5 border-b border-l border-border/70 relative group">
                    <button
                      onClick={() => toggleCompare(product.id)}
                      className="absolute top-4 right-4 z-10 w-7 h-7 rounded-full bg-background border border-border flex items-center justify-center text-muted-foreground hover:text-red-500 hover:border-red-200 transition-colors cursor-pointer"
                      title="Remove"
                      aria-label="Remove from compare"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    <div className="aspect-square relative rounded-2xl overflow-hidden bg-[#F3F0EA] dark:bg-[#1E1D1B] mb-3 p-3">
                      <Image
                        src={product.images?.[0] || "/images/hero/slide-1-v3.png"}
                        alt={product.name}
                        fill
                        className="object-contain p-2"
                      />
                    </div>
                    <h3 className="font-semibold text-xs sm:text-sm text-foreground line-clamp-2 leading-tight">
                      <Link href={`/products/${product.slug}`} className="hover:text-foreground/75 transition-colors">
                        {product.name}
                      </Link>
                    </h3>
                    <div className="pt-3">
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-foreground text-background text-[11px] font-semibold tracking-wider uppercase hover:bg-foreground/85 transition-all shadow-xs"
                      >
                        <MessageSquare className="h-3 w-3 text-background" />
                        <span>Inquire</span>
                      </a>
                    </div>
                  </div>
                );
              })}

              {/* Price Row */}
              <div className="font-bold text-xs uppercase tracking-wider text-muted-foreground p-4 border-b border-border/70 flex items-center bg-secondary/30">
                Price
              </div>
              {products.map((product) => (
                <div key={product.id} className="p-4 border-b border-l border-border/70 font-bold text-sm text-foreground flex items-center">
                  {formatPrice(product.price)}
                </div>
              ))}

              {/* Category Row */}
              <div className="font-bold text-xs uppercase tracking-wider text-muted-foreground p-4 border-b border-border/70 flex items-center bg-secondary/30">
                Category
              </div>
              {products.map((product) => (
                <div key={product.id} className="p-4 border-b border-l border-border/70 text-xs font-medium text-foreground flex items-center">
                  {product.category}
                </div>
              ))}

              {/* Material Row */}
              <div className="font-bold text-xs uppercase tracking-wider text-muted-foreground p-4 border-b border-border/70 flex items-center bg-secondary/30">
                Material
              </div>
              {products.map((product) => (
                <div key={product.id} className="p-4 border-b border-l border-border/70 text-xs text-muted-foreground flex items-center">
                  {product.material || "Genuine Store Selection"}
                </div>
              ))}

              {/* Sizes Row */}
              <div className="font-bold text-xs uppercase tracking-wider text-muted-foreground p-4 border-b border-border/70 flex items-center bg-secondary/30">
                Sizes
              </div>
              {products.map((product) => (
                <div key={product.id} className="p-4 border-b border-l border-border/70 text-xs flex items-center">
                  <div className="flex flex-wrap gap-1">
                    {product.sizes?.length ? (
                      product.sizes.map((size) => (
                        <span key={size} className="px-2 py-0.5 bg-secondary text-foreground text-[11px] font-semibold rounded-md border border-border/60">
                          {size}
                        </span>
                      ))
                    ) : (
                      <span className="text-muted-foreground">Standard</span>
                    )}
                  </div>
                </div>
              ))}

              {/* Colors Row */}
              <div className="font-bold text-xs uppercase tracking-wider text-muted-foreground p-4 flex items-center bg-secondary/30">
                Colors
              </div>
              {products.map((product) => (
                <div key={product.id} className="p-4 border-l border-border/70 text-xs flex items-center">
                  <div className="flex flex-wrap gap-1">
                    {product.colors?.length ? (
                      product.colors.map((color) => (
                        <span key={color} className="px-2 py-0.5 bg-secondary text-foreground text-[11px] font-medium rounded-full border border-border/60">
                          {color}
                        </span>
                      ))
                    ) : (
                      <span className="text-muted-foreground">Standard</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
