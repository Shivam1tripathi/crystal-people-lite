"use server";

import { cookies } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { findProfile, getSupabase } from "@/lib/auth";
import { sessionCookie } from "@/lib/supabase";

export async function signIn(_previousError: string, form: FormData) {
  const demo = form.get("demo");
  let email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  let password = String(form.get("password") ?? "");

  // Demo shortcuts are available only when explicitly configured on the server.
  if (demo === "manager") {
    email = "manager@example.com";
    password = process.env.DEMO_MANAGER_PASSWORD ?? "";
  } else if (demo === "employee") {
    email = "employee01@example.com";
    password = process.env.DEMO_EMPLOYEE01_PASSWORD ?? "";
  }

  if (!email || !password) return "Enter your email and password.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return "Enter a valid email address.";

  const db = await getSupabase(true);
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    if (error?.status === 429)
      return "Too many attempts. Wait a minute and try again.";
    if (!error?.status || error.status >= 500)
      return "Sign-in is unavailable. Please try again.";
    return "Incorrect email or password. Please try again.";
  }

  const profile = await findProfile(db, data.user.id);
  if (!profile) {
    await db.auth.signOut({ scope: "local" });
    return "This account has no team profile. Contact your manager.";
  }

  redirect(`/${profile.role}`, RedirectType.replace);
}

export async function signOut() {
  const db = await getSupabase(true);
  const { error } = await db.auth.signOut({ scope: "local" });
  if (error) {
    // Clear this browser's session even if the sign-out request failed.
    const jar = await cookies();
    for (const { name } of jar.getAll()) {
      if (name === sessionCookie || name.startsWith(`${sessionCookie}.`))
        jar.delete(name);
    }
  }
  redirect("/", RedirectType.replace);
}
