import { Suspense } from "react";
import CatalogContent from "./CatalogContent";
import { createClient } from "@/lib/supabase/server";
import { Product } from "@/types/product";
import {
  PUBLIC_PRODUCT_COLUMNS,
  formatPublicProduct,
  type PublicProductRow,
} from "@/lib/security/publicQueries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Men's Collection | Priya FootWear",
  description: "Browse our premium range of formal wear, casual sneakers, sports running shoes, and comfortable home slides.",
  openGraph: {
    title: "Men's Collection | Priya FootWear",
    description: "Browse our premium range of formal wear, casual sneakers, sports running shoes, and comfortable home slides.",
    type: "website",
  }
};

export default async function ProductsPage() {
  const supabase = await createClient();
  
  // Fetch published products only with explicit public column allowlist
  const { data, error } = await supabase
    .from("products")
    .select(PUBLIC_PRODUCT_COLUMNS)
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[catalog:ProductsPage] Query failed:", error.code || "ERR");
  }

  const products: Product[] = (data || []).map((row) =>
    formatPublicProduct(row as PublicProductRow)
  );

  return (
    <div className="pt-20 bg-background min-h-screen">
      <Suspense fallback={
        <div className="max-w-7xl mx-auto px-4 py-32 flex flex-col items-center justify-center space-y-3 text-center">
          <div className="flex items-center gap-2 text-muted-foreground">
            <span className="text-xs font-medium tracking-wide">Loading footwear collection...</span>
          </div>
        </div>
      }>
        <CatalogContent initialProducts={products} />
      </Suspense>
    </div>
  );
}
