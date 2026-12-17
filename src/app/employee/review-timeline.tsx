"use client";

import { cn } from "cn";
import {
  BadgeCheck,
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  Clock3,
  MessageSquareText,
  Star,
  UsersRound,
} from "lucide-react";
import { useState } from "react";
import { average, dimensions, monthLabel, type Review } from "@/lib/reviews";
import { ScoreOverview } from "./score-overview";

const submissionDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const ratings = {
  output_quality: { Icon: BadgeCheck, color: "text-[#16816c]" },
  attendance: { Icon: Clock3, color: "text-[#4774b9]" },
  teamwork: { Icon: UsersRound, color: "text-[#8562ba]" },
};

function ReviewBody({ review }: { review: Review }) {
  return (
    <>
      <dl className="grid gap-4 border-t py-5 sm:grid-cols-3 sm:gap-6">
        {dimensions.map(({ key, label }) => {
          const { Icon, color } = ratings[key];
          return (
            <div
              key={key}
              className="flex items-center justify-between gap-2 sm:block"
            >
              <dt className="flex items-center gap-2 text-[13px] font-medium">
                <Icon size={17} className={color} aria-hidden />
                {label}
              </dt>
              <dd className="flex items-center gap-3 sm:mt-2.5">
                <span
                  aria-hidden
                  className={cn("flex w-16 gap-1 sm:w-auto sm:grow", color)}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span
                      key={n}
                      className={cn(
                        "h-2 flex-1 rounded-sm",
                        n <= review[key] ? "bg-current" : "bg-muted",
                      )}
                    />
                  ))}
                </span>
                <span className="whitespace-nowrap text-sm font-semibold">
                  {review[key]}{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    / 5
                  </span>
                </span>
              </dd>
            </div>
          );
        })}
      </dl>
      <div className="rounded-xl bg-[#f4f8f6] p-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <MessageSquareText aria-hidden size={16} className="text-primary" />
          Manager feedback
        </h3>
        <p className="mt-2 text-sm leading-6 wrap-anywhere whitespace-pre-wrap text-[#405852]">
          {review.comment}
        </p>
      </div>
    </>
  );
}

export function ReviewTimeline({ reviews }: { reviews: Review[] }) {
  const [expanded, setExpanded] = useState([reviews[0].review_month]);
  const allOpen = expanded.length === reviews.length;

  function toggle(month: string) {
    setExpanded((open) =>
      open.includes(month)
        ? open.filter((value) => value !== month)
        : [...open, month],
    );
  }

  function showMonth(month: string) {
    if (!expanded.includes(month)) setExpanded([...expanded, month]);
    requestAnimationFrame(() => {
      const target = document.getElementById(`month-${month}`);
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "start" });
    });
  }

  return (
    <div className="grid items-start gap-y-5 lg:grid-cols-[minmax(0,1fr)_328px] lg:gap-x-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-[28px] font-semibold tracking-tight sm:text-[32px]">
          My reviews
        </h1>
        {reviews.length > 1 && (
          <button
            type="button"
            onClick={() =>
              setExpanded(allOpen ? [] : reviews.map((r) => r.review_month))
            }
            className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border bg-card px-3 text-[13px] font-medium shadow-xs hover:bg-muted sm:text-sm"
          >
            {allOpen ? (
              <ChevronsDownUp size={16} aria-hidden />
            ) : (
              <ChevronsUpDown size={16} aria-hidden />
            )}
            {allOpen ? "Collapse all" : "Expand all"}
          </button>
        )}
      </div>
      <ol aria-label="Review timeline" className="min-w-0 lg:col-start-1">
        {reviews.map((review, index) => {
          const month = review.review_month;
          const isOpen = expanded.includes(month);
          return (
            <li
              key={month}
              className="relative pb-4 pl-6 last:pb-0 not-last:before:absolute not-last:before:top-10 not-last:before:left-[7px] not-last:before:h-full not-last:before:w-0.5 not-last:before:bg-border sm:pl-9"
            >
              <span
                aria-hidden
                className={cn(
                  "absolute top-9 left-0 size-4 rounded-full border-[3px] border-background ring-1",
                  isOpen
                    ? "bg-primary ring-primary/30"
                    : "bg-[#a5bdb6] ring-border",
                )}
              />
              <article
                className={cn(
                  "rounded-2xl border bg-card shadow-xs",
                  isOpen && "border-[#bedad0]",
                )}
              >
                <h2>
                  <button
                    type="button"
                    id={`month-${month}`}
                    aria-expanded={isOpen}
                    aria-controls={`review-${month}`}
                    onClick={() => toggle(month)}
                    className="flex w-full cursor-pointer scroll-mt-5 items-center justify-between gap-2 rounded-2xl p-4 text-left hover:bg-[#f8fbfa] focus-visible:outline-2 sm:px-6 sm:py-5"
                  >
                    <span>
                      <span className="flex flex-wrap items-center gap-2 font-semibold tracking-tight sm:text-lg">
                        {monthLabel(month.slice(0, 7))}
                        {index === 0 && (
                          <span className="rounded-full bg-[#def4ea] px-2.5 py-1 text-xs leading-none font-medium tracking-normal text-primary max-[385px]:sr-only">
                            Latest
                          </span>
                        )}
                      </span>
                      <span className="mt-1 block text-xs text-muted-foreground sm:text-[13px]">
                        <span className="max-[340px]:sr-only">Submitted </span>
                        <time dateTime={review.created_at}>
                          {submissionDate.format(new Date(review.created_at))}
                        </time>
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold tabular-nums sm:text-base">
                      <Star
                        aria-hidden
                        size={16}
                        className="fill-[#f4b54b] text-[#f4b54b]"
                      />
                      <span className="sr-only">Average</span>
                      {average(review)}{" "}
                      <span className="text-xs font-normal text-muted-foreground">
                        / 5
                      </span>
                      <ChevronDown
                        aria-hidden
                        size={18}
                        className={cn(
                          "ml-1 text-muted-foreground transition-transform sm:ml-4",
                          isOpen && "rotate-180",
                        )}
                      />
                    </span>
                  </button>
                </h2>
                <div
                  hidden={!isOpen}
                  id={`review-${month}`}
                  className="px-4 pb-4 sm:px-6 sm:pb-6"
                >
                  {isOpen && <ReviewBody review={review} />}
                </div>
              </article>
            </li>
          );
        })}
      </ol>
      <ScoreOverview reviews={reviews} onSelect={showMonth} />
    </div>
  );
}
