
import "server-only";

import type { User } from "@supabase/supabase-js";
import type { cookies } from "next/headers";

import { createClient } from "@/utils/supabase/server";

type CookieStore = Awaited<ReturnType<typeof cookies>>;

export type AdminRole =
  | "super_admin"
  | "content_admin"
  | "inbox_manager"
  | "editor"
  | "community_moderator"
  | "analyst";

export type AdminMembership = {
  id: string;
  user_id: string;
  role: AdminRole;
  is_active: boolean;
};

export type AdminContext = {
  user: User | null;
  membership: AdminMembership | null;
  error: Error | null;
};

export async function getAdminContext(
  cookieStore: CookieStore
): Promise<AdminContext> {
  const supabase = createClient(cookieStore);

  // Verify the authenticated user's identity with Supabase.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      user: null,
      membership: null,
      error: authError,
    };
  }

  // Retrieve this user's active administrator membership.
  const { data, error: membershipError } = await supabase
    .from("admin_memberships")
    .select("id, user_id, role, is_active")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (membershipError) {
    return {
      user,
      membership: null,
      error: membershipError,
    };
  }

  return {
    user,
    membership: data as AdminMembership | null,
    error: null,
  };
}
