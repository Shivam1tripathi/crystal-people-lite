import type { Database } from "@/lib/database.types";

type Tables = Database["public"]["Tables"];

export const dimensions = [
  { key: "output_quality", label: "Output Quality" },
  { key: "attendance", label: "Attendance" },
  { key: "teamwork", label: "Teamwork" },
] as const;

export type Scores = Pick<
  Tables["reviews"]["Row"],
  (typeof dimensions)[number]["key"]
>;
export type Draft = Scores & { comment: string };
export type Review = Draft & { review_month: string; created_at: string };
export type Employee = Pick<
  Tables["profiles"]["Row"],
  "id" | "name" | "email" | "department" | "designation"
> & { reviews: Review[] };

export const commentLimit = 2000;

export function validRating(score: number) {
  return Number.isInteger(score) && score >= 1 && score <= 5;
}

export function averageScore(scores: Scores) {
  return (scores.output_quality + scores.attendance + scores.teamwork) / 3;
}

export function average(scores: Scores) {
  return averageScore(scores).toFixed(1);
}

export function currentMonth(today = new Date()) {
  return today
    .toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
    .slice(0, 7);
}

export function validMonth(
  month: string | null,
  current: string,
): month is string {
  return (
    typeof month === "string" &&
    /^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(month) &&
    month <= current
  );
}

export function monthLabel(month: string) {
  return new Date(`${month}-01`).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}
