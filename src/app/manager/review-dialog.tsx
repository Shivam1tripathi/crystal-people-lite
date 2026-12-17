import { CalendarDays, LoaderCircle, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import { submitReview } from "./actions";
import { ReviewDetails, ReviewHistory } from "./review-details";
import { ReviewForm } from "./review-form";
import {
  dimensions,
  type Draft,
  type Employee,
  initials,
  monthLabel,
  type Review,
} from "@/lib/reviews";

type Props = {
  employee: Employee;
  month: string;
  mode: "write" | "view" | "history";
  saved?: Review;
  onClose: (saved?: boolean) => void;
};

export function ReviewDialog({ employee, month, mode, saved, onClose }: Props) {
  const [draft, setDraft] = useState<Draft>({
    output_quality: 0,
    attendance: 0,
    teamwork: 0,
    comment: "",
  });
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const dirty =
    !!draft.comment || dimensions.some(({ key }) => draft[key] !== 0);

  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function dismiss() {
    if (saving) return;
    if (
      !dirty ||
      window.confirm(`Discard your unsaved review for ${employee.name}?`)
    )
      onClose();
  }

  function showPreview(value: boolean) {
    setError("");
    setPreview(value);
    heading.current?.focus();
  }

  async function save() {
    if (saving || conflict) return;
    setSaving(true);
    setError("");
    try {
      const result = await submitReview(employee.id, month, draft);
      if (result.error) setError(result.error);
      else if (result.conflict) {
        setConflict(true);
        heading.current?.focus();
      } else onClose(true);
    } catch {
      setError(
        "We couldn't confirm the submission. Check your connection and try again. We'll check for an existing review first.",
      );
    } finally {
      setSaving(false);
    }
  }

  const titles = {
    history: "Review history",
    view: "Monthly review",
    write: "Write review",
  };
  let title = titles[mode];
  if (preview) title = "Confirm review";
  if (conflict) title = "Review already submitted";

  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) dismiss();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-30 bg-[#0c2624]/40 backdrop-blur-[2px]" />
        <Dialog.Content
          className="fixed top-1/2 left-1/2 z-40 flex max-h-[94dvh] w-[calc(100%-1.5rem)] max-w-[540px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl bg-card text-sm shadow-xl focus:outline-none"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            heading.current?.focus();
          }}
        >
          <div className="flex shrink-0 items-center justify-between gap-2 border-b px-5 py-4 sm:px-7">
            <Dialog.Title
              tabIndex={-1}
              ref={heading}
              className="text-xl font-semibold tracking-tight outline-none sm:text-2xl"
            >
              {title}
            </Dialog.Title>
            <Dialog.Close
              disabled={saving}
              aria-label="Close review"
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-muted"
            >
              <X size={19} />
            </Dialog.Close>
          </div>
          <div
            key={title}
            className="min-h-0 overflow-y-auto overscroll-contain px-5 pt-4 pb-5 sm:px-7 sm:pt-5 sm:pb-7"
          >
            <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl bg-[#e8f5ef] p-3.5">
              <span
                aria-hidden
                className="grid size-10 place-items-center rounded-full bg-primary font-medium text-white"
              >
                {initials(employee.name)}
              </span>
              <Dialog.Description className="min-w-0 grow wrap-anywhere">
                <span className="block font-semibold text-foreground">
                  {employee.name}
                </span>
                <span className="text-xs text-muted-foreground">
                  {employee.email}
                </span>
              </Dialog.Description>
              {mode !== "history" && (
                <span className="flex items-center gap-2 text-[13px] font-medium text-primary">
                  <CalendarDays size={15} aria-hidden />
                  {monthLabel(month)}
                </span>
              )}
            </div>

            {mode === "history" && <ReviewHistory reviews={employee.reviews} />}
            {mode === "view" && saved && <ReviewDetails review={saved} />}
            {mode === "write" && !preview && (
              <ReviewForm
                draft={draft}
                onChange={setDraft}
                onPreview={() => showPreview(true)}
                onCancel={dismiss}
              />
            )}
            {preview && (
              <>
                {conflict && (
                  <div className="mb-5 border-b pb-5">
                    <p
                      role="alert"
                      className="mb-4 rounded-lg bg-[#fff4df] p-3 text-[#814d16]"
                    >
                      A different review was submitted for this month. Your
                      draft hasn't replaced it.
                    </p>
                    {saved && (
                      <>
                        <h3 className="mb-3 text-base font-semibold text-primary">
                          Saved review
                        </h3>
                        <ReviewDetails review={saved} />
                      </>
                    )}
                  </div>
                )}
                {conflict && (
                  <h3 className="mb-3 text-base font-semibold">
                    Your unsaved draft
                  </h3>
                )}
                <ReviewDetails
                  review={{ ...draft, comment: draft.comment.trim() }}
                />
                {!conflict && (
                  <>
                    <p className="mt-5 rounded-lg bg-[#fff5e4] p-3 text-[13px] leading-5 text-[#78491a]">
                      {employee.name} will be able to see this review. You can't
                      edit it after submission.
                    </p>
                    {error && (
                      <p role="alert" className="mt-4 text-destructive">
                        {error}
                      </p>
                    )}
                    <div className="mt-6 flex justify-end gap-3">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => showPreview(false)}
                        className="h-11 cursor-pointer rounded-lg border px-4 font-medium hover:bg-muted disabled:opacity-60"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={save}
                        className="flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 font-medium text-white hover:bg-[#0b574c] disabled:opacity-70"
                      >
                        {saving && (
                          <LoaderCircle
                            aria-hidden
                            className="animate-spin"
                            size={16}
                          />
                        )}
                        {saving ? "Submitting…" : "Submit review"}
                      </button>
                    </div>
                  </>
                )}
              </>
            )}
            {(mode !== "write" || conflict) && (
              <div className="mt-6 flex justify-end">
                <Dialog.Close className="h-10 cursor-pointer rounded-lg border px-5 font-medium hover:bg-muted">
                  Close
                </Dialog.Close>
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
