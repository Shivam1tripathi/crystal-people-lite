import { LoaderCircle, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { CoachReply } from "@/lib/feedback-coach";
import type { Draft } from "@/lib/reviews";

type Props = {
  draft: Draft;
  ready: boolean;
  onApply: (text: string) => void;
};

export function FeedbackCoach({ draft, ready, onApply }: Props) {
  const [reply, setReply] = useState<CoachReply | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const active = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      active.current?.abort();
    },
    [],
  );

  async function suggest() {
    if (!ready || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setReply(null);
    setError("");
    try {
      const response = await fetch("/manager/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
        signal: AbortSignal.any([
          controller.signal,
          AbortSignal.timeout(30000),
        ]),
      });
      const result = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok) {
        setError(
          result?.error || "The coach is unavailable. Please try again.",
        );
      } else if (
        ["suggestion", "question"].includes(result?.kind) &&
        typeof result.text === "string"
      ) {
        setReply(result);
      } else {
        setError(
          "The coach returned an unreadable response. Please try again.",
        );
      }
    } catch {
      if (!controller.signal.aborted)
        setError("Couldn't reach the coach. Your draft is still here.");
    } finally {
      active.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return (
    <section
      aria-label="AI feedback coach"
      className="mt-4 rounded-xl border border-[#cde6db] bg-[#f3f9f6] p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-primary">
          <Sparkles size={16} aria-hidden /> Gemini feedback coach
        </h3>
        <button
          type="button"
          onClick={suggest}
          disabled={!ready || busy}
          className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border border-[#bdd9cc] bg-card px-3 text-xs font-semibold text-primary hover:bg-accent disabled:cursor-default disabled:opacity-55"
        >
          {busy && (
            <LoaderCircle size={14} aria-hidden className="animate-spin" />
          )}
          {busy ? "Thinking…" : reply ? "Try again" : "Suggest wording"}
        </button>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">
        {ready
          ? "Suggest wording sends this draft and the three ratings to Google Gemini. Use fictional work examples only."
          : "Choose three ratings and add a work example to get a suggestion from Google Gemini. Use fictional examples only."}
      </p>
      <div aria-live="polite">
        {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
        {reply && (
          <div className="mt-3 border-t border-[#cde6db] pt-3">
            <h4 className="text-sm font-semibold">
              {reply.kind === "question"
                ? "Add a little detail"
                : "Suggested wording"}
            </h4>
            <p className="mt-1 text-sm leading-6 wrap-anywhere whitespace-pre-wrap">
              {reply.text}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {reply.kind === "suggestion" && (
                <button
                  type="button"
                  onClick={() => {
                    setReply(null);
                    onApply(reply.text);
                  }}
                  className="h-9 cursor-pointer rounded-lg bg-primary px-3 text-xs font-semibold text-white hover:bg-[#0b574c]"
                >
                  Use suggestion
                </button>
              )}
              <button
                type="button"
                onClick={() => setReply(null)}
                className="h-9 cursor-pointer rounded-lg px-3 text-xs font-semibold text-muted-foreground hover:bg-muted"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
