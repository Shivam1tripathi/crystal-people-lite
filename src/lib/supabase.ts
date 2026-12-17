import { type CookieMethodsServer, createServerClient } from "@supabase/ssr";
import type { Database } from "./database.types";

export const sessionCookie = "crystal-session";

// A new client per request keeps each person's session separate.
export function createSupabase(cookies: CookieMethodsServer) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Set the Supabase URL and publishable key in .env.local.");
  }

  return createServerClient<Database>(url, key, {
    cookies,
    cookieOptions: {
      name: sessionCookie,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    },
  });
}
