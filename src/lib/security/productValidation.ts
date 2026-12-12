import { z } from "zod";

export const PRODUCT_CATEGORIES = [
  "Formal",
  "Casual",
  "Sports",
  "Sandals",
  "Slippers",
  "Belts",
] as const;

export const PRODUCT_STATUSES = [
  "published",
  "draft",
  "archived",
  "coming_soon",
] as const;

export const uuidSchema = z.string().uuid("Invalid product identifier.");

/**
 * Validates product image URLs:
 * - Relative local asset paths starting with "/images/" (without traversal/control chars)
 * - HTTPS URLs from valid origins (no javascript:, data:, blob:, http:, file:)
 */
export const productImageUrlSchema = z
  .string()
  .trim()
  .min(1, "Image URL cannot be empty.")
  .max(1024, "Image URL is too long.")
  .refine(
    (val) => {
      if (/[\r\n\0]/.test(val)) return false;
      if (val.startsWith("/images/")) {
        return !val.includes("..") && !val.includes("\\");
      }
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    {
      message:
        "Image URLs must use HTTPS or a valid local /images/ asset path.",
    }
  );

const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug must be at least 2 characters.")
  .max(140, "Slug must be under 140 characters.")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must contain lowercase letters, numbers, and hyphens only.");

const sizeOrColorItemSchema = z
  .string()
  .trim()
  .min(1)
  .max(40);

export const createProductSchema = z
  .object({
    name: z.string().trim().min(2, "Product name is too short.").max(160, "Product name is too long."),
    slug: slugSchema,
    description: z.string().trim().min(1, "Description is required.").max(4000, "Description is too long."),
    price: z.number().finite().positive("Price must be greater than zero.").max(1000000, "Price exceeds maximum allowed value."),
    original_price: z
      .number()
      .finite()
      .positive("Original price must be greater than zero.")
      .max(1000000)
      .nullable()
      .optional(),
    category: z.enum(PRODUCT_CATEGORIES),
    sizes: z.array(sizeOrColorItemSchema).max(30).default([]),
    colors: z.array(sizeOrColorItemSchema).max(20).default([]),
    images: z.array(productImageUrlSchema).min(1, "At least one product image is required.").max(12),
    material: z.string().trim().max(240).nullable().optional(),
    featured: z.boolean().default(false),
    newArrival: z.boolean().default(false),
    status: z.enum(PRODUCT_STATUSES).default("published"),
  })
  .strict();

export const updateProductSchema = z
  .object({
    name: z.string().trim().min(2).max(160).optional(),
    slug: slugSchema.optional(),
    description: z.string().trim().min(1).max(4000).optional(),
    price: z.number().finite().positive().max(1000000).optional(),
    original_price: z.number().finite().positive().max(1000000).nullable().optional(),
    category: z.enum(PRODUCT_CATEGORIES).optional(),
    sizes: z.array(sizeOrColorItemSchema).max(30).optional(),
    colors: z.array(sizeOrColorItemSchema).max(20).optional(),
    images: z.array(productImageUrlSchema).min(1).max(12).optional(),
    material: z.string().trim().max(240).nullable().optional(),
    featured: z.boolean().optional(),
    newArrival: z.boolean().optional(),
    status: z.enum(PRODUCT_STATUSES).optional(),
  })
  .strict()
  .refine((obj) => Object.keys(obj).length > 0, {
    message: "At least one updatable field must be provided.",
  });

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
