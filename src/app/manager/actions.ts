"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import {
  commentLimit,
  currentMonth,
  dimensions,
  type Draft,
  validMonth,
  validRating,
} from "@/lib/reviews";

export async function submitReview(
  employeeId: string,
  month: string,
  draft: Draft,
) {
  const { db, profile } = await requireRole("manager");

  if (
    typeof employeeId !== "string" ||
    !employeeId ||
    !validMonth(month, currentMonth())
  )
    return { error: "Select an employee and a valid review month." };
  if (!draft || dimensions.some(({ key }) => !validRating(draft[key])))
    return { error: "Give a whole score from 1 to 5 for each rating." };
  if (
    typeof draft.comment !== "string" ||
    !draft.comment.trim() ||
    draft.comment.length > commentLimit
  )
    return {
      error: `Enter written feedback of up to ${commentLimit} characters.`,
    };

  const review = {
    employee_id: employeeId,
    manager_id: profile.id,
    review_month: `${month}-01`,
    output_quality: draft.output_quality,
    attendance: draft.attendance,
    teamwork: draft.teamwork,
    comment: draft.comment.trim(),
  };

  // A retry after a lost response may already have succeeded.
  const { data: existing, error: readError } = await db
    .from("reviews")
    .select("manager_id, output_quality, attendance, teamwork, comment")
    .eq("employee_id", employeeId)
    .eq("review_month", review.review_month)
    .maybeSingle();

  if (readError)
    return { error: "Could not check for existing reviews. Please try again." };
  if (existing) {
    const same =
      existing.manager_id === profile.id &&
      existing.comment === review.comment &&
      dimensions.every(({ key }) => existing[key] === review[key]);
    revalidatePath("/manager");
    return { conflict: !same };
  }

  // The database also enforces uniqueness if two tabs submit at once.
  const { error } = await db.from("reviews").insert(review);
  if (error && error.code !== "23505") {
    if (error.code === "23514" || error.code === "23503")
      return {
        error: "Check the employee, month and ratings before submitting.",
      };
    return {
      error:
        "We couldn't save the review. Your draft is here. Please try again.",
    };
  }
  revalidatePath("/manager");
  return { conflict: Boolean(error) };
}
