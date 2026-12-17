import { currentAccount } from "@/lib/auth";
import { anonymize, askGemini, needsPrivacyEdit } from "@/lib/feedback-coach";
import {
  commentLimit,
  dimensions,
  validRating,
  type Draft,
} from "@/lib/reviews";

// A small per-manager limit for this demo. Google also enforces account-wide limits.
const recentRequests = new Map<string, number[]>();

function takeRequest(manager: string) {
  const now = Date.now();
  const times = (recentRequests.get(manager) ?? []).filter(
    (time) => now - time < 60000,
  );
  if (times.length >= 5) return false;
  recentRequests.set(manager, [...times, now]);
  return true;
}

function fail(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const account = await currentAccount();
  if (!account) return fail("Please sign in again.", 401);
  if (account.profile.role !== "manager")
    return fail("Only managers can use the coach.", 403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return fail("Use a JSON draft.", 415);
  if (Number(request.headers.get("content-length")) > 16384)
    return fail("This draft is too long.", 413);
  const reader = request.body?.getReader();
  if (!reader) return fail("Missing draft.", 400);
  let size = 0;
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 16384) {
      await reader.cancel();
      return fail("This draft is too long.", 413);
    }
    chunks.push(new Uint8Array(value));
  }
  const body = await new Response(new Blob(chunks)).json().catch(() => null);
  if (
    typeof body?.comment !== "string" ||
    !body.comment.trim() ||
    body.comment.length > commentLimit ||
    dimensions.some(({ key }) => !validRating(body[key]))
  ) {
    return fail(
      "Select all three ratings and add a work example of up to 2,000 characters.",
      400,
    );
  }
  if (needsPrivacyEdit(body.comment))
    return Response.json({
      kind: "question",
      text: "Can you describe the work you observed and remove contact or personal details?",
    });
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key)
    return fail(
      "Gemini hasn't been connected yet. You can still finish your review.",
      503,
    );
  if (!takeRequest(account.profile.id))
    return fail("Give the coach a minute before trying again.", 429);

  const { data: team, error } = await account.db
    .from("profiles")
    .select("name");
  if (error) return fail("Couldn't prepare the draft. Please try again.", 503);
  const draft: Draft = {
    output_quality: body.output_quality,
    attendance: body.attendance,
    teamwork: body.teamwork,
    comment: anonymize(
      body.comment,
      team.map((person) => person.name),
    ),
  };
  try {
    const signal = AbortSignal.any([
      request.signal,
      AbortSignal.timeout(20000),
    ]);
    const reply = await askGemini(draft, key, signal);
    if (!reply)
      return fail(
        "The AI request limit was reached. Try later or finish your review manually.",
        429,
      );
    return Response.json(reply);
  } catch {
    return fail(
      "The coach couldn't return a suggestion. Try again or continue with your own feedback.",
      503,
    );
  }
}
