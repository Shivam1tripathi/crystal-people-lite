import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { FeedbackCoach } from "./feedback-coach";
import {
  average,
  commentLimit,
  dimensions,
  type Draft,
  validRating,
} from "@/lib/reviews";

type Props = {
  draft: Draft;
  onChange: (draft: Draft) => void;
  onPreview: () => void;
  onCancel: () => void;
};

export function ReviewForm({ draft, onChange, onPreview, onCancel }: Props) {
  const [attempted, setAttempted] = useState(false);
  const missing = dimensions.find(({ key }) => !validRating(draft[key]));
  const tooLong = draft.comment.length > commentLimit;
  const empty = !draft.comment.trim();

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setAttempted(true);
        if (missing) {
          event.currentTarget
            .querySelector<HTMLInputElement>(`input[name="${missing.key}"]`)
            ?.focus();
        } else if (empty || tooLong) {
          event.currentTarget.querySelector("textarea")?.focus();
        } else {
          onPreview();
        }
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold">Performance ratings</h3>
        <span
          aria-live="polite"
          className="rounded-md bg-accent px-2.5 py-1 text-xs font-medium text-primary"
        >
          Average {missing ? "—" : `${average(draft)} / 5`}
        </span>
      </div>
      <p className="mt-1 text-[13px] text-muted-foreground">
        Rate each area from 1 (needs improvement) to 5 (excellent).
      </p>
      {dimensions.map(({ key, label }) => (
        <fieldset key={key} className="mt-4">
          <legend className="mb-2 font-medium">{label}</legend>
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <label key={value} className="relative cursor-pointer">
                <input
                  type="radio"
                  name={key}
                  value={value}
                  checked={draft[key] === value}
                  required
                  className="peer sr-only"
                  onChange={() => onChange({ ...draft, [key]: value })}
                />
                <span className="grid h-10 place-items-center rounded-lg border font-medium transition-colors peer-not-checked:hover:bg-muted peer-checked:border-primary peer-checked:bg-primary peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-primary/60 peer-focus-visible:ring-offset-2">
                  {value}
                </span>
              </label>
            ))}
          </div>
          {attempted && !validRating(draft[key]) && (
            <p role="alert" className="mt-1 text-xs text-destructive">
              Choose a score for {label}.
            </p>
          )}
        </fieldset>
      ))}

      <div className="mt-5 flex items-center justify-between">
        <label htmlFor="feedback" className="font-medium">
          Written feedback
        </label>
        <span
          id="length"
          className={
            tooLong
              ? "text-xs text-destructive"
              : "text-xs text-muted-foreground"
          }
        >
          {draft.comment.length} / {commentLimit}
        </span>
      </div>
      <textarea
        id="feedback"
        required
        value={draft.comment}
        onChange={(e) => onChange({ ...draft, comment: e.target.value })}
        aria-describedby="length"
        aria-invalid={tooLong || (attempted && empty)}
        placeholder="What went well? What could they improve next month?"
        className="mt-2 block min-h-25 w-full resize-y rounded-lg border p-3 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 aria-invalid:border-destructive sm:text-sm"
      />
      {tooLong && (
        <p role="alert" className="mt-1 text-xs text-destructive">
          Keep feedback within {commentLimit} characters.
        </p>
      )}
      {attempted && empty && (
        <p role="alert" className="mt-1 text-xs text-destructive">
          Add written feedback before continuing.
        </p>
      )}

      <FeedbackCoach
        draft={draft}
        ready={!missing && !empty && !tooLong}
        onApply={(text) => onChange({ ...draft, comment: text })}
      />

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          className="h-11 cursor-pointer rounded-lg border px-4 font-medium hover:bg-muted"
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 font-medium text-white hover:bg-[#0b574c]"
        >
          Preview review <ArrowRight size={16} aria-hidden />
        </button>
      </div>
    </form>
  );
}
