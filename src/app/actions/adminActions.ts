"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import {
  handleCreateProduct,
  handleUpdateProduct,
  handleDeleteProduct,
  handleToggleFeatured,
  handleToggleNewArrival,
  handleUploadImage,
  handleChangePassword,
} from "@/lib/security/adminHandlers";

export async function createProductAction(productData: unknown) {
  const supabase = await createClient();
  return handleCreateProduct(supabase, productData, revalidatePath);
}

export async function updateProductAction(productId: string, productData: unknown) {
  const supabase = await createClient();
  return handleUpdateProduct(supabase, productId, productData, revalidatePath);
}

export async function deleteProductAction(productId: string) {
  const supabase = await createClient();
  return handleDeleteProduct(supabase, productId, revalidatePath);
}

export async function toggleFeaturedAction(productId: string, currentStatus: boolean) {
  const supabase = await createClient();
  return handleToggleFeatured(supabase, productId, currentStatus, revalidatePath);
}

export async function toggleNewArrivalAction(productId: string, currentStatus: boolean) {
  const supabase = await createClient();
  return handleToggleNewArrival(supabase, productId, currentStatus, revalidatePath);
}

export async function uploadImageAction(formData: FormData) {
  const supabase = await createClient();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    throw new Error("Missing uploaded image file.");
  }
  return handleUploadImage(supabase, file);
}

export async function changePasswordAction(formData: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}) {
  const supabase = await createClient();

  const verifyCredentials = async (email: string, password: string) => {
    const { createClient: createSupabaseClient } = await import("@supabase/supabase-js");
    const authVerifyClient = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false } }
    );
    const { error } = await authVerifyClient.auth.signInWithPassword({
      email,
      password,
    });
    return !error;
  };

  return handleChangePassword(supabase, verifyCredentials, formData);
}
