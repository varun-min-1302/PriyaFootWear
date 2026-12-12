import type { SupabaseClient, User } from "@supabase/supabase-js";

export class UnauthorizedError extends Error {
  constructor(message = "Unauthorized: Invalid session.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends Error {
  constructor(message = "Forbidden: Administrator privileges required.") {
    super(message);
    this.name = "ForbiddenError";
  }
}

export interface VerifiedAdminContext<TClient extends SupabaseClient = SupabaseClient> {
  supabase: TClient;
  user: User;
  adminId: string;
}

/**
 * Verifies both that the caller holds a valid authenticated Supabase session
 * (via getUser(), never unverified cookie session data) and that their user ID
 * is explicitly registered in public.admins.
 */
export async function verifyAdminSession<TClient extends SupabaseClient>(
  supabase: TClient
): Promise<VerifiedAdminContext<TClient>> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new UnauthorizedError("Unauthorized: Invalid or expired session.");
  }

  const { data: adminRecord, error: adminError } = await supabase
    .from("admins")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (adminError || !adminRecord?.id) {
    throw new ForbiddenError("Forbidden: Administrator access required.");
  }

  return {
    supabase,
    user,
    adminId: adminRecord.id,
  };
}
