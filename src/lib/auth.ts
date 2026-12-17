import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabase } from "./supabase";

export type Role = "manager" | "employee";

export async function getSupabase(writable = false) {
  const jar = await cookies();
  return createSupabase({
    getAll: () => jar.getAll(),
    setAll(changes) {
      // Only server actions can write cookies. The proxy refreshes them for pages.
      if (!writable) return;
      for (const { name, value, options } of changes) {
        jar.set(name, value, options);
      }
    },
  });
}

export async function findProfile(
  db: ReturnType<typeof createSupabase>,
  userId: string,
) {
  const { data, error } = await db
    .from("profiles")
    .select("id, name, role, department, designation")
    .eq("auth_user_id", userId)
    .maybeSingle();

  if (error) throw new Error("Could not load your profile. Please try again.");
  if (!data || (data.role !== "manager" && data.role !== "employee"))
    return null;
  return data;
}

export async function currentAccount() {
  const db = await getSupabase();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return null;

  const profile = await findProfile(db, user.id);
  return profile ? { db, profile } : null;
}

export async function requireRole(role: Role) {
  const account = await currentAccount();
  if (!account) redirect("/");
  if (account.profile.role !== role) redirect(`/${account.profile.role}`);
  return account;
}
