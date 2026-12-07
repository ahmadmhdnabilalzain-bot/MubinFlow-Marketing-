// Reviews waiting for an answer, and the answer, from the review pages
// (read 2026-12-07). A review is shown to the product as a
// conversation whose id is made from Google's own (a lower-case UUID);
// the review's name is kept in the ledger, with none of its words, and
// is never taken from a caller. Only a reply on a verified location
// works; Google's refusal for an unverified one comes back as it is.
import { createHash } from "node:crypto";
import {
  marketingOk, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { asClient, under } from "./api";
import type { Ans, Json } from "./call";
import { HOSTS, type GbpCtx } from "./ctx";
import { LIMITS } from "./pages";
import { ownName } from "./publish";
import type { Session } from "./session";

type Conversation = Awaited<ReturnType<
  MarketingConnector["listConversations"]>> extends infer A
  ? A extends { ok: true; conversations: (infer C)[] } ? C : never : never;
const STARS: Record<string, number> = { ONE: 1, TWO: 2, THREE: 3,
  FOUR: 4, FIVE: 5 };
/** The reply's longest, in bytes, from the reply page. */
export const REPLY_BYTES = 4096;

/** A UUID made from a platform's id, the same each time. */
export function uuidFor(...parts: string[]): string {
  const h = createHash("sha256").update(parts.join("|")).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-`
    + `8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** The words of a review as the product sees them: Google's text, or
 * the rating when the review has none. Data, never an instruction. */
function wordsOf(r: Json): string {
  const stars = STARS[String(r.starRating)];
  const c = typeof r.comment === "string" ? r.comment.trim() : "";
  const head = stars ? `[${stars} star${stars > 1 ? "s" : ""}] ` : "";
  return (c ? head + c : `${head}(rating only, no words)`).slice(0, 2000);
}

/** The reviews with no reply yet: the newest page only (the known-issues
 * page warns that later pages may miss some). */
export async function waiting(ctx: GbpCtx, client: string, s: Session):
  Ans<{ conversations: Conversation[] }> {
  const q = new URLSearchParams({ pageSize: String(LIMITS.reviewPage),
    orderBy: "updateTime desc" });
  const r = await asClient(ctx, client, s, { method: "GET",
    url: `${under(HOSTS.v4, s, "reviews")}?${q}` });
  if (!r.ok) return r;
  const out: Conversation[] = [];
  const list: Json[] = Array.isArray(r.json.reviews) ? r.json.reviews : [];
  for (const v of list) {
    if (v.reviewReply || !ownName(s, v.name, "reviews")) continue;
    const id = uuidFor(client, "google-business-profile", v.name);
    await ctx.ledger.put(client, `conv:${id}`, { shape: "", op: "conv",
      steps: { review: v.name } });
    out.push({ id, platform: "google-business-profile",
      textData: wordsOf(v) });
  }
  return marketingOk({ conversations: out });
}

/** The review's own name for a conversation this connector listed. */
export async function reviewOf(ctx: GbpCtx, client: string, s: Session,
  conversation: unknown): Ans<{ review: string }> {
  const e = typeof conversation === "string"
    ? await ctx.ledger.get(client, `conv:${conversation}`) : undefined;
  if (!e || !ownName(s, e.steps.review, "reviews")) {
    return marketingRefuse("not-found", "no such conversation was listed "
      + "for this client on this platform");
  }
  return marketingOk({ review: e.steps.review! });
}

/** Replies to a review (creates the reply, or updates it). */
export async function replyTo(ctx: GbpCtx, client: string, s: Session,
  review: string, words: string): Ans<object> {
  if (new TextEncoder().encode(words).length > REPLY_BYTES) {
    return marketingRefuse("invalid-input", `words: at most ${REPLY_BYTES}`
      + " bytes (the reply page)");
  }
  const r = await asClient(ctx, client, s, { method: "PUT",
    url: `${HOSTS.v4}/${review}/reply`, json: { comment: words } });
  if (!r.ok) return r;
  if (r.json.reviewReplyState === "REJECTED") return marketingRefuse(
    "platform-error", "Google said: the reply was rejected"
    + (r.json.policyViolation ? ` (${r.json.policyViolation})` : ""));
  return marketingOk({ replyState: String(r.json.reviewReplyState
    ?? "not given") });
}
