import { createClient } from "@/lib/supabase/server";
import ProductDetailClient from "./ProductDetailClient";
import { Product } from "@/types/product";
import { notFound } from "next/navigation";
import {
  PUBLIC_PRODUCT_COLUMNS,
  formatPublicProduct,
  type PublicProductRow,
} from "@/lib/security/publicQueries";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const supabase = await createClient();
  
  const { data: product } = await supabase
    .from("products")
    .select("name, description, images")
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (!product) {
    return {
      title: "Product Not Found",
    };
  }

  return {
    title: `${product.name} | Priya Footwear`,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: product.images && product.images[0] ? [{ url: product.images[0] }] : [{ url: "/placeholder.jpg" }],
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description: product.description,
      images: product.images && product.images[0] ? [product.images[0]] : ["/placeholder.jpg"],
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  // Fetch published product by slug only
  const { data, error } = await supabase
    .from("products")
    .select(PUBLIC_PRODUCT_COLUMNS)
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (error || !data) {
    notFound();
  }

  // Fetch published related products
  const { data: relatedData } = await supabase
    .from("products")
    .select(PUBLIC_PRODUCT_COLUMNS)
    .eq("status", "published")
    .eq("category", data.category)
    .neq("id", data.id)
    .limit(3);

  const product: Product = formatPublicProduct(data as PublicProductRow);
  const relatedProducts: Product[] = (relatedData || []).map((row) =>
    formatPublicProduct(row as PublicProductRow)
  );

  return <ProductDetailClient product={product} relatedProducts={relatedProducts} />;
}
