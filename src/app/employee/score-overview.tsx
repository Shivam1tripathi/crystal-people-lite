import { cn } from "cn";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import {
  averageScore,
  dimensions,
  monthLabel,
  type Review,
} from "@/lib/reviews";

type Props = { reviews: Review[]; onSelect: (month: string) => void };

export function ScoreOverview({ reviews, onSelect }: Props) {
  const [metric, setMetric] = useState("average");
  const category = dimensions.find(({ key }) => key === metric);
  const overall =
    reviews.reduce((sum, review) => sum + averageScore(review), 0) /
    reviews.length;
  const recent = reviews.slice(0, 6).reverse();
  const multipleYears =
    recent[0].review_month.slice(0, 4) !== reviews[0].review_month.slice(0, 4);

  return (
    <aside
      aria-label="Score overview"
      className="overflow-hidden rounded-2xl border bg-card shadow-xs lg:sticky lg:top-6 lg:col-start-2 lg:row-start-2"
    >
      <div className="bg-[#e0f2eb] bg-[url('/summit.svg')] bg-size-[68%_auto] bg-position-[right_49%] bg-no-repeat sm:max-lg:bg-position-[right_39%]">
        <div className="bg-linear-to-r from-[#e0f2eb] from-40% to-transparent to-81% p-6 text-[#104c43]">
          <h2 className="text-sm font-medium">Average score</h2>
          <p className="mt-1 text-4xl font-semibold tracking-tight">
            {overall.toFixed(1)}{" "}
            <span className="text-lg font-medium text-[#427365]">/ 5</span>
          </p>
          <p className="mt-1.5 text-[13px]">
            {reviews.length === 1
              ? "1 review"
              : `Across ${reviews.length} reviews`}
          </p>
        </div>
      </div>
      {reviews.length > 1 && (
        <div className="p-5 sm:p-6">
          <h2 className="font-semibold tracking-tight">Score history</h2>
          <div className="relative mt-3">
            <select
              aria-label="Chart score"
              value={metric}
              onChange={(e) => setMetric(e.target.value)}
              className="h-10 w-full cursor-pointer appearance-none rounded-lg border bg-card px-3 pr-9 text-sm hover:border-primary/50 focus-visible:outline-2"
            >
              <option value="average">Monthly average</option>
              {dimensions.map(({ key, label }) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden
              size={16}
              className="pointer-events-none absolute top-3 right-3 text-muted-foreground"
            />
          </div>
          <div className="mt-5 flex justify-around">
            {recent.map((review) => {
              const month = review.review_month.slice(0, 7);
              const score = category
                ? review[category.key]
                : averageScore(review);
              const label = category ? String(score) : score.toFixed(1);
              const date = monthLabel(month);
              const latest = review.review_month === reviews[0].review_month;
              return (
                <button
                  type="button"
                  key={month}
                  onClick={() => onSelect(review.review_month)}
                  aria-label={`Open ${date} review, ${category?.label ?? "average"} ${label} out of 5`}
                  title={`Open ${date} review`}
                  className="group flex min-w-0 flex-1 cursor-pointer flex-col items-center rounded-md text-xs tabular-nums hover:bg-muted/60 focus-visible:outline-2"
                >
                  <span className="flex h-36 w-full flex-col items-center justify-end gap-2 border-b">
                    <span className="font-semibold">{label}</span>
                    <span
                      className={cn(
                        "w-3/5 max-w-9 rounded-t-md transition-colors group-hover:bg-[#20836f]",
                        latest ? "bg-primary" : "bg-[#a3d4c5]",
                      )}
                      style={{ height: `${score * 16}%` }}
                    />
                  </span>
                  <span
                    className={cn(
                      "mt-2",
                      latest
                        ? "font-semibold text-primary"
                        : "text-muted-foreground",
                    )}
                  >
                    {date.slice(0, 3)}
                    {multipleYears && (
                      <span className="mt-0.5 block">{month.slice(0, 4)}</span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-5 text-xs leading-5 text-muted-foreground">
            {reviews.length > 6 && "Showing the last 6 reviews. "}Select a bar
            to read the review.
          </p>
        </div>
      )}
    </aside>
  );
}
