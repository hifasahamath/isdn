import { supabase } from "@/lib/supabase";
import type { User, UserRole, RDC } from "@/types";

export async function fetchAllProfiles(): Promise<User[]> {
  const { data: profiles, error: profErr } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });
  if (profErr) throw profErr;

  const { data: roles, error: roleErr } = await supabase
    .from("user_roles")
    .select("user_id, role");
  if (roleErr) throw roleErr;

  const roleMap = new Map<string, UserRole>();
  for (const r of roles ?? []) {
    roleMap.set(r.user_id, r.role as UserRole);
  }

  return (profiles ?? []).map((p) => mapProfileToUser(p, roleMap.get(p.id) ?? "customer"));
}

export async function fetchProfileById(userId: string): Promise<User | null> {
  const { data: profile, error: profErr } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  if (profErr) return null;

  const { data: roleData } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .single();

  return mapProfileToUser(profile, (roleData?.role as UserRole) ?? "customer");
}

export async function toggleUserActive(userId: string, isActive: boolean) {
  const { error } = await supabase
    .from("profiles")
    .update({ is_active: isActive, updated_at: new Date().toISOString() })
    .eq("id", userId);
  if (error) throw error;
}

export async function fetchRdcs(): Promise<RDC[]> {
  const { data, error } = await supabase
    .from("rdcs")
    .select("*")
    .order("name");
  if (error) throw error;
  return (data ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    province: r.province,
    address: r.address,
    contactNumber: r.contact_number,
  }));
}

// ── Mapper ──

function mapProfileToUser(row: Record<string, unknown>, role: UserRole): User {
  return {
    uid: row.id as string,
    fullName: row.full_name as string,
    email: row.email as string,
    role,
    phone: (row.phone as string) || undefined,
    retailerName: (row.retailer_name as string) || undefined,
    assignedRdcId: (row.assigned_rdc_id as string) || undefined,
    isActive: row.is_active as boolean,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}
