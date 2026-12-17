import { type NextRequest, NextResponse } from "next/server";
import { createSupabase } from "@/lib/supabase";

// Refresh expired cookies before a page reads them. The page checks the role.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createSupabase({
    getAll: () => request.cookies.getAll(),
    setAll(cookies, headers) {
      for (const { name, value } of cookies) request.cookies.set(name, value);
      response = NextResponse.next({ request });
      for (const { name, value, options } of cookies) {
        response.cookies.set(name, value, options);
      }
      for (const [name, value] of Object.entries(headers)) {
        response.headers.set(name, value);
      }
    },
  });

  await supabase.auth.getClaims();
  return response;
}

export const config = {
  matcher: ["/", "/manager/:path*", "/employee/:path*"],
};
