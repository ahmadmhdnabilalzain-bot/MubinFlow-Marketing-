// Sends a direct message: a reply inside the 24-hour window, or one
// private reply to a comment (Send API: POST /{page}/messages, with
// `recipient` the person's id or a comment id; pages read
// 2026-12-10). The window is read again from Meta at the moment of
// sending; a listing seen earlier is not trusted. Outside the window
// nothing is sent and the refusal says why.
import {
  marketingOk, marketingRefuse, marketingIsPlainText,
} from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import { send, type Ans, type Json } from "./graph";
import { commentOf } from "./comments";
import {
  lastFromPerson, messagesOf, noTime, nowOf, ownOf, type DmPlat,
} from "./dm-read";
import {
  privateReplyVerdict, textProblem, windowVerdict,
} from "./dm-rules";
import type { Steps } from "./ledger";
import { sendOnce } from "./ledger";
import type { Session } from "./session";

const bad = (m: string) => marketingRefuse("invalid-input", m);
const closed = (reason: string) => marketingRefuse(
  "operation-not-offered", reason);
const enc = (v: unknown) => new TextEncoder().encode(JSON.stringify(v));

function post(ctx: MetaCtx, client: string, s: Session, p: DmPlat,
  body: Json): Ans<object> {
  return send(ctx, { client, platform: p }, s.pageToken, { method: "POST",
    path: `${s.page}/messages`, bytes: { data: enc(body),
      type: "application/json" } }).then((r) => r.ok
    ? (typeof r.json.message_id === "string" ? marketingOk({
      messageId: r.json.message_id }) : marketingRefuse("platform-error",
      "Meta did not confirm the message")) : r);
}

/** Replies in a conversation this connector listed, if the person's
 * last message is less than 24 hours old. */
export async function replyDm(ctx: MetaCtx, client: string, s: Session,
  p: DmPlat, listed: unknown, words: unknown, steps: Steps): Ans<object> {
  const why = textProblem(words);
  if (why) return bad(why);
  if (!marketingIsPlainText(String(words))) return bad("words that could "
    + "hold a card number");
  const e = typeof listed === "string"
    ? await ctx.ledger.get(client, `dm:${listed}`) : undefined;
  if (!e || e.steps.platform !== p || !e.steps.conv) return marketingRefuse(
    "not-found", "no such message thread was listed for this client");
  const own = ownOf(s, p), now = await nowOf(ctx);
  if (!own) return marketingRefuse("not-linked", "no account is linked");
  if (now === undefined) return noTime();
  const m = await messagesOf(ctx, client, s, p, e.steps.conv);
  if (!m.ok) return m;
  const last = lastFromPerson(m.messages, own);
  const v = windowVerdict(last?.at, now);
  if (!v.ok) return closed(v.reason);
  return sendOnce(steps, "dm", () => post(ctx, client, s, p, {
    recipient: { id: e.steps.user }, messaging_type: "RESPONSE",
    message: { text: words } }));
}

/** One private reply to a comment this connector listed, within seven
 * days of the comment; a comment gets one. */
export async function privateReply(ctx: MetaCtx, client: string,
  s: Session, p: DmPlat, listed: unknown, words: unknown,
  steps: Steps): Ans<object> {
  const why = textProblem(words);
  if (why) return bad(why);
  if (!marketingIsPlainText(String(words))) return bad("words that could "
    + "hold a card number");
  const c = await commentOf(ctx, client, p, listed);
  if (!c.ok) return c;
  const used = await ctx.ledger.get(client, `private:${c.comment}`);
  if (used) return closed("a comment gets one "
    + "private reply, and this one has had it");
  const now = await nowOf(ctx);
  if (now === undefined) return noTime();
  const t = await send(ctx, { client, platform: p }, s.pageToken, {
    method: "GET", path: c.comment, query: { fields:
      p === "instagram" ? "timestamp" : "created_time" } });
  if (!t.ok) return t;
  const v = privateReplyVerdict(Date.parse(String(
    t.json.timestamp ?? t.json.created_time)), now);
  if (!v.ok) return closed(v.reason);
  const r = await sendOnce(steps, "dm", () => post(ctx, client, s, p, {
    recipient: { comment_id: c.comment }, message: { text: words } }));
  if (r.ok) await ctx.ledger.put(client, `private:${c.comment}`, {
    shape: "", op: "private", steps: { platform: p } });
  return r;
}
