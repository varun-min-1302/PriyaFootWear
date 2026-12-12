"use server";

import { createClient } from "@/lib/supabase/server";
import { Product } from "@/types/product";
import { uuidSchema } from "@/lib/security/productValidation";
import { checkRateLimit } from "@/lib/security/rateLimiter";
import {
  PUBLIC_PRODUCT_COLUMNS,
  formatPublicProduct,
  type PublicProductRow,
} from "@/lib/security/publicQueries";

type AnalyticsMetric = "view" | "share" | "enquiry";

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  if (!Array.isArray(ids) || ids.length === 0) return [];

  const validIds = ids
    .slice(0, 50)
    .filter((id) => uuidSchema.safeParse(id).success);

  if (validIds.length === 0) return [];

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select(PUBLIC_PRODUCT_COLUMNS)
    .eq("status", "published")
    .in("id", validIds);

  if (error) {
    console.error("[catalog:getProductsByIds] Query failed:", error.code || "ERR");
    return [];
  }

  return (data || []).map((row) => formatPublicProduct(row as PublicProductRow));
}

async function recordMetric(id: string, metric: AnalyticsMetric) {
  const parsed = uuidSchema.safeParse(id);
  if (!parsed.success) return;

  // Throttle repeated increments per product/metric within 30s window
  const allowed = checkRateLimit(`metric:${metric}:${parsed.data}`, 10, 30_000);
  if (!allowed) return;

  const supabase = await createClient();

  // Verify the target product is published before incrementing metrics
  const { data: publishedProduct } = await supabase
    .from("products")
    .select("id")
    .eq("id", parsed.data)
    .eq("status", "published")
    .maybeSingle();

  if (!publishedProduct?.id) return;

  // Atomic increment via SECURITY DEFINER RPC (see v3_security_migration.sql).
  // Fails silently if the RPC migration has not yet been applied in Supabase,
  // avoiding insecure direct anon UPDATE permissions on public.products.
  const { error } = await supabase.rpc("increment_product_metric", {
    p_product_id: parsed.data,
    p_metric: metric,
  });

  if (error && error.code !== "PGRST202") {
    console.error("[analytics:recordMetric] RPC failed:", error.code || "ERR");
  }
}

export async function recordProductView(id: string) {
  await recordMetric(id, "view");
}

export async function recordProductShare(id: string) {
  await recordMetric(id, "share");
}

export async function recordProductEnquiry(id: string) {
  await recordMetric(id, "enquiry");
}
