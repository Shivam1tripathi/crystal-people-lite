import { ClipboardList, RefreshCw } from "lucide-react";
import { Workspace } from "@/components/workspace";
import { requireRole } from "@/lib/auth";
import { ReviewTimeline } from "./review-timeline";

export const metadata = { title: "My reviews | Crystal People Lite" };

export default async function EmployeePage() {
  const { db, profile } = await requireRole("employee");
  const { data: reviews, error } = await db
    .from("reviews")
    .select(
      "review_month, output_quality, attendance, teamwork, comment, created_at",
    )
    .eq("employee_id", profile.id)
    .order("review_month", { ascending: false });

  return (
    <Workspace profile={profile}>
      <p className="mb-2 text-sm text-muted-foreground sm:hidden">
        {profile.name} · {profile.department}
      </p>
      {error ? (
        <section
          role="alert"
          className="rounded-2xl border bg-card px-5 py-12 text-center"
        >
          <h1 className="text-xl font-semibold">
            We couldn't load your reviews.
          </h1>
          <a
            href="/employee"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white"
          >
            <RefreshCw size={16} aria-hidden /> Try again
          </a>
        </section>
      ) : reviews.length === 0 ? (
        <>
          <h1 className="text-[28px] font-semibold tracking-tight sm:text-[32px]">
            My reviews
          </h1>
          <section className="mt-5 overflow-hidden rounded-2xl border bg-card shadow-xs sm:flex sm:flex-row-reverse sm:bg-[#e0f2eb]">
            <div className="h-36 bg-[url('/summit.svg')] bg-cover bg-position-[center_47%] sm:h-auto sm:w-2/5">
              <div className="hidden h-full bg-linear-to-r from-[#e0f2eb] to-transparent to-55% sm:block" />
            </div>
            <div className="p-8 text-center sm:w-3/5 sm:p-10 sm:text-left lg:p-14">
              <ClipboardList
                aria-hidden
                size={28}
                className="mx-auto text-primary sm:mx-0"
              />
              <h2 className="mt-4 text-xl font-semibold">No reviews yet</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Your first review will appear here when your manager submits it.
              </p>
            </div>
          </section>
        </>
      ) : (
        <ReviewTimeline reviews={reviews} />
      )}
    </Workspace>
  );
}
