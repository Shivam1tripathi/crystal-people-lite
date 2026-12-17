import { Workspace } from "@/components/workspace";
import { requireRole } from "@/lib/auth";
import { currentMonth } from "@/lib/reviews";
import { Dashboard } from "./dashboard";

export const metadata = { title: "Team reviews | Crystal People Lite" };

export default async function ManagerPage() {
  const { db, profile } = await requireRole("manager");

  // This small team fits in one query. A profile can also be the reviewer,
  // so specify the employee relationship when loading the history.
  const { data: employees, error } = await db
    .from("profiles")
    .select(`
      id, name, department, designation, email,
      reviews!reviews_employee_id_fkey(
        review_month, output_quality, attendance, teamwork, comment, created_at
      )
    `)
    .eq("role", "employee")
    .order("name")
    .order("review_month", { referencedTable: "reviews", ascending: false });

  return (
    <Workspace profile={profile}>
      {error ? (
        <section
          role="alert"
          className="rounded-xl border bg-card p-8 text-center"
        >
          <h1 className="font-semibold">We couldn't load the team reviews.</h1>
          <a
            className="mt-3 inline-block text-primary underline"
            href="/manager"
          >
            Try again
          </a>
        </section>
      ) : (
        <Dashboard employees={employees} current={currentMonth()} />
      )}
    </Workspace>
  );
}
