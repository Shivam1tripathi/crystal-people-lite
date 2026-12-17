import { createSupabase } from "../src/lib/supabase.ts";

const supabase = createSupabase({ getAll: () => [], setAll: () => {} });

// The publishable key must reach both tables without granting access to anyone signed out.
for (const table of ["profiles", "reviews"]) {
  const { error } = await supabase.from(table).select("id").limit(1);

  if (!error) {
    throw new Error(
      `Unexpected public access to ${table}. Check the table grants.`,
    );
  }
  if (error.code !== "42501") {
    throw new Error(`Could not verify ${table}: ${error.message}`);
  }
  console.log(`${table} - connected, signed-out access denied`);
}
