import type { SupabaseClient } from "@supabase/supabase-js";
import { verifyAdminSession } from "./adminAuth";
import {
  createProductSchema,
  updateProductSchema,
  uuidSchema,
} from "./productValidation";
import { validateImageUpload } from "./uploadValidation";

export type RevalidateFn = (path: string) => void;

function revalidateStorefront(revalidate: RevalidateFn) {
  try {
    revalidate("/admin");
    revalidate("/admin/analytics");
    revalidate("/products");
    revalidate("/");
  } catch {
    // Revalidation can throw outside Next.js request context (e.g. unit tests)
  }
}

export async function handleCreateProduct(
  supabase: SupabaseClient,
  rawProductData: unknown,
  revalidate: RevalidateFn
) {
  await verifyAdminSession(supabase);
  const parsed = createProductSchema.parse(rawProductData);

  const { error: dbError } = await supabase
    .from("products")
    .insert([parsed]);

  if (dbError) {
    console.error("[admin:createProduct] Database error:", dbError.code || "UNKNOWN");
    throw new Error("Unable to create product. Please verify fields and try again.");
  }

  revalidateStorefront(revalidate);
  return { success: true };
}

export async function handleUpdateProduct(
  supabase: SupabaseClient,
  rawProductId: string,
  rawProductData: unknown,
  revalidate: RevalidateFn
) {
  await verifyAdminSession(supabase);

  const productId = uuidSchema.parse(rawProductId);
  const parsed = updateProductSchema.parse(rawProductData);

  const { data, error: dbError } = await supabase
    .from("products")
    .update(parsed)
    .eq("id", productId)
    .select("id");

  if (dbError) {
    console.error("[admin:updateProduct] Database error:", dbError.code || "UNKNOWN");
    throw new Error("Unable to update product.");
  }

  if (!data || data.length === 0) {
    throw new Error("Product not found or access denied.");
  }

  revalidateStorefront(revalidate);
  return { success: true };
}

export async function handleDeleteProduct(
  supabase: SupabaseClient,
  rawProductId: string,
  revalidate: RevalidateFn
) {
  await verifyAdminSession(supabase);
  const productId = uuidSchema.parse(rawProductId);

  const { error: dbError } = await supabase
    .from("products")
    .delete()
    .eq("id", productId);

  if (dbError) {
    console.error("[admin:deleteProduct] Database error:", dbError.code || "UNKNOWN");
    throw new Error("Unable to delete product.");
  }

  revalidateStorefront(revalidate);
  return { success: true };
}

export async function handleToggleFeatured(
  supabase: SupabaseClient,
  rawProductId: string,
  currentStatus: boolean,
  revalidate: RevalidateFn
) {
  await verifyAdminSession(supabase);
  const productId = uuidSchema.parse(rawProductId);

  if (typeof currentStatus !== "boolean") {
    throw new Error("Invalid status flag.");
  }

  const { error: dbError } = await supabase
    .from("products")
    .update({ featured: !currentStatus })
    .eq("id", productId);

  if (dbError) {
    console.error("[admin:toggleFeatured] Database error:", dbError.code || "UNKNOWN");
    throw new Error("Unable to update featured status.");
  }

  revalidateStorefront(revalidate);
  return { success: true };
}

export async function handleToggleNewArrival(
  supabase: SupabaseClient,
  rawProductId: string,
  currentStatus: boolean,
  revalidate: RevalidateFn
) {
  await verifyAdminSession(supabase);
  const productId = uuidSchema.parse(rawProductId);

  if (typeof currentStatus !== "boolean") {
    throw new Error("Invalid status flag.");
  }

  const { error: dbError } = await supabase
    .from("products")
    .update({ newArrival: !currentStatus })
    .eq("id", productId);

  if (dbError) {
    console.error("[admin:toggleNewArrival] Database error:", dbError.code || "UNKNOWN");
    throw new Error("Unable to update new-arrival status.");
  }

  revalidateStorefront(revalidate);
  return { success: true };
}

export async function handleUploadImage(
  supabase: SupabaseClient,
  file: { type: string; arrayBuffer: () => Promise<ArrayBuffer> } | null
) {
  await verifyAdminSession(supabase);

  if (!file) {
    throw new Error("No image file provided.");
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const validated = validateImageUpload(file.type || "", buffer);

  const { error } = await supabase.storage
    .from("product-images")
    .upload(validated.storagePath, validated.buffer, {
      contentType: validated.mimeType,
      upsert: false,
    });

  if (error) {
    console.error("[admin:uploadImage] Storage error:", error.message);
    throw new Error("Failed to upload image to storage.");
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("product-images").getPublicUrl(validated.storagePath);

  return { publicUrl };
}

export async function handleChangePassword(
  supabase: SupabaseClient,
  verifyCredentials: (email: string, password: string) => Promise<boolean>,
  formData: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }
) {
  const { user } = await verifyAdminSession(supabase);
  const { currentPassword, newPassword, confirmPassword } = formData;

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { success: false, error: "All password fields are required." };
  }

  if (newPassword.length < 8) {
    return { success: false, error: "New password must be at least 8 characters long." };
  }

  if (newPassword !== confirmPassword) {
    return { success: false, error: "New password and confirmation do not match." };
  }

  if (newPassword === currentPassword) {
    return { success: false, error: "New password must be different from current password." };
  }

  if (!user.email) {
    return { success: false, error: "Authenticated user email not found." };
  }

  const isCurrentValid = await verifyCredentials(user.email, currentPassword);
  if (!isCurrentValid) {
    return { success: false, error: "Current password is incorrect." };
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (updateError) {
    console.error("[admin:changePassword] Update failed:", updateError.status || "ERR");
    return { success: false, error: "Unable to update password. Please verify requirements and try again." };
  }

  return { success: true, message: "Your password has been changed successfully." };
}
