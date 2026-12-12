import { Product } from "@/types/product";

/**
 * Explicit column selection for public storefront product queries.
 * Deliberately excludes internal analytics counters (view_count, share_count, enquiry_count).
 */
export const PUBLIC_PRODUCT_COLUMNS =
  "id, name, slug, description, price, original_price, category, sizes, colors, images, material, featured, newArrival, status, created_at";

export interface PublicProductRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number | string;
  original_price?: number | string | null;
  category: string;
  sizes?: string[] | null;
  colors?: string[] | null;
  images?: string[] | null;
  material?: string | null;
  featured?: boolean | null;
  newArrival?: boolean | null;
  status?: string | null;
  created_at?: string;
  createdAt?: string;
}

export function formatPublicProduct(row: PublicProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    price: Number(row.price),
    category: row.category as Product["category"],
    sizes: row.sizes || [],
    colors: row.colors || [],
    images: row.images || [],
    material: row.material ?? undefined,
    featured: Boolean(row.featured),
    newArrival: Boolean(row.newArrival),
    original_price: row.original_price ? Number(row.original_price) : undefined,
    status: (row.status as Product["status"]) || "published",
    createdAt: row.createdAt || row.created_at || "",
  };
}
