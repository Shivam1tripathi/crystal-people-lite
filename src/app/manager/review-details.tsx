import { ChevronDown, Star } from "lucide-react";
import {
  average,
  dimensions,
  type Draft,
  monthLabel,
  type Review,
} from "@/lib/reviews";

export function ReviewDetails({
  review,
}: {
  review: Draft & { created_at?: string };
}) {
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold">Performance ratings</h3>
        <span className="flex items-center gap-1.5 font-medium text-primary">
          <Star
            size={15}
            className="fill-[#f4b54b] text-[#f4b54b]"
            aria-hidden
          />
          {average(review)} / 5
        </span>
      </div>
      <dl className="mt-3 space-y-3 rounded-xl bg-[#f3f7f6] p-4">
        {dimensions.map(({ key, label }) => (
          <div key={key} className="flex items-center justify-between gap-2">
            <dt>{label}</dt>
            <dd className="flex items-center gap-2 font-semibold tabular-nums">
              <span className="hidden gap-1 min-[400px]:flex" aria-hidden>
                {[1, 2, 3, 4, 5].map((n) => (
                  <span
                    key={n}
                    className={
                      n <= review[key]
                        ? "h-2 w-4 rounded-sm bg-[#36a08a]"
                        : "h-2 w-4 rounded-sm bg-border"
                    }
                  />
                ))}
              </span>
              {review[key]} / 5
            </dd>
          </div>
        ))}
      </dl>
      <h3 className="mt-5 font-semibold">Written feedback</h3>
      <p className="mt-2 leading-6 wrap-anywhere whitespace-pre-wrap text-muted-foreground">
        {review.comment}
      </p>
      {review.created_at && (
        <p className="mt-5 text-xs text-muted-foreground">
          Submitted on{" "}
          {new Date(review.created_at).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "Asia/Kolkata",
          })}{" "}
          IST
        </p>
      )}
    </>
  );
}

export function ReviewHistory({ reviews }: { reviews: Review[] }) {
  if (!reviews.length)
    return (
      <p className="py-6 text-center text-muted-foreground">
        No reviews yet for this employee.
      </p>
    );

  return (
    <div className="space-y-3">
      {reviews.map((review, index) => (
        <details
          key={review.review_month}
          open={index === 0}
          className="group overflow-hidden rounded-xl border"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 bg-[#f6f9f8] p-4 font-semibold">
            {monthLabel(review.review_month.slice(0, 7))}
            <span className="ml-auto text-primary group-open:hidden">
              {average(review)} / 5
            </span>
            <ChevronDown
              size={16}
              className="group-open:rotate-180"
              aria-hidden
            />
          </summary>
          <div className="border-t p-4">
            <ReviewDetails review={review} />
          </div>
        </details>
      ))}
    </div>
  );
}
