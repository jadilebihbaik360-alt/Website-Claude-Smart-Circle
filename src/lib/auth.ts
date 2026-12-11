import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile, Role } from "@/types/db";

export const getProfile = cache(async (): Promise<Profile | null> => {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    return (data as Profile) ?? null;
  } catch {
    return null;
  }
});

export async function requireProfile(next = "/dashboard"): Promise<Profile> {
  const p = await getProfile();
  if (!p) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (p.status === "suspended") redirect("/login?error=suspended");
  return p;
}

export async function requireRole(roles: Role[], next = "/admin"): Promise<Profile> {
  const p = await requireProfile(next);
  if (!roles.includes(p.role)) redirect("/dashboard?error=forbidden");
  return p;
}

export const STAFF_ROLES: Role[] = ["super_admin", "content_manager"];
export const ADMIN_AREA_ROLES: Role[] = ["super_admin", "content_manager", "coach"];
export const ROLE_LABEL: Record<Role, string> = {
  super_admin: "Super Admin", content_manager: "Content Manager", coach: "Coach", member: "Member",
};
