// Comments waiting for an answer, replies, and moderation, from the
// Instagram comment pages and the Page comment pages (read 2026-12-06).
// A comment is shown to the product as a conversation whose id is
// made from the platform's own (a lower-case UUID); the platform's id
// is kept in the ledger and never taken from a caller.
import { createHash } from "node:crypto";
import {
  marketingOk, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import { send, type Ans, type Json, type Who } from "./graph";
import { isId } from "./graph";
import type { Session } from "./session";

type Plat = "instagram" | "facebook";
type Conversation = Awaited<ReturnType<
  MarketingConnector["listConversations"]>> extends infer A
  ? A extends { ok: true; conversations: (infer C)[] } ? C : never : never;
const FB_ID = /^\d{1,30}_\d{1,30}$|^\d{1,30}$/;
const MEDIA_LOOKED_AT = 10;

/** A UUID made from a platform's id, the same each time. */
export function uuidFor(...parts: string[]): string {
  const h = createHash("sha256").update(parts.join("|")).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-`
    + `8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

const iso = (v: unknown) => {
  const t = Date.parse(String(v));
  return Number.isNaN(t) ? "1970-01-01T00:00:00.000Z"
    : new Date(t).toISOString();
};
const tokenOf = (s: Session, p: Plat) => p === "instagram" ? s.user
  : s.pageToken;
const okId = (p: Plat, v: unknown): v is string => p === "instagram"
  ? isId(v) : typeof v === "string" && FB_ID.test(v);

type Row = { id: string; who: string; words: string; at: string;
  mine: boolean; answered: boolean };

function rowsOf(p: Plat, s: Session, list: Json[]): Row[] {
  const mineName = p === "instagram" ? s.igName : s.page;
  return list.flatMap((c) => {
    const who = String(p === "instagram" ? c.username
      : c.from?.id ?? "");
    const kids: Json[] = (p === "instagram" ? c.replies?.data
      : c.comments?.data) ?? [];
    const words = String(p === "instagram" ? c.text : c.message ?? "");
    if (!okId(p, c.id) || !words) return [];
    return [{ id: c.id, words, at: iso(p === "instagram" ? c.timestamp
      : c.created_time), mine: who === mineName,
    who: String(p === "instagram" ? c.username : c.from?.name ?? "unknown"),
    answered: kids.some((k) => String(p === "instagram" ? k.username
      : k.from?.id) === mineName) }];
  });
}

async function lookAt(ctx: MetaCtx, w: Who, token: string, path: string,
  query: Record<string, string | number>): Ans<{ data: Json[] }> {
  const r = await send(ctx, w, token, { method: "GET", path, query });
  return r.ok ? marketingOk({ data: Array.isArray(r.json.data)
    ? r.json.data : [] }) : r;
}

/** The conversations waiting: top-level comments the account has not
 * answered, on its latest posts. */
export async function waiting(ctx: MetaCtx, client: string, s: Session,
  p: Plat): Ans<{ conversations: Conversation[] }> {
  const w = { client, platform: p }, token = tokenOf(s, p);
  const top = await lookAt(ctx, w, token, p === "instagram"
    ? `${s.ig}/media` : `${s.page}/posts`, { fields: "id",
    limit: MEDIA_LOOKED_AT });
  if (!top.ok) return top;
  const out: Conversation[] = [];
  for (const m of top.data.filter((x) => isId(x.id) || FB_ID.test(x.id))) {
    const c = await lookAt(ctx, w, token, `${m.id}/comments`, p === "instagram"
      ? { fields: "id,text,username,timestamp,replies{id,username}",
        limit: 50 } : { filter: "toplevel", limit: 50, fields:
        "id,message,created_time,from{id,name},comments.limit(5){from{id}}" });
    if (!c.ok) return c;
    for (const r of rowsOf(p, s, c.data).filter((x) => !x.mine
      && !x.answered)) {
      const id = uuidFor(client, p, r.id);
      const conv = { id, platform: p, textData: r.words.slice(0, 2000) };
      await ctx.ledger.put(client, `conv:${id}`, { shape: "", op: "conv",
        steps: { platform: p, comment: r.id } });
      out.push(conv);
    }
  }
  return marketingOk({ conversations: out });
}

/** The platform's own id for a conversation this connector listed. */
export async function commentOf(ctx: MetaCtx, client: string, p: Plat,
  conversation: unknown): Ans<{ comment: string }> {
  const e = typeof conversation === "string"
    ? await ctx.ledger.get(client, `conv:${conversation}`) : undefined;
  if (!e || e.steps.platform !== p || !e.steps.comment) {
    return marketingRefuse("not-found", "no such conversation was listed "
      + "for this client on this platform");
  }
  return marketingOk({ comment: e.steps.comment });
}

/** Replies to a comment. */
export function replyTo(ctx: MetaCtx, client: string, s: Session, p: Plat,
  comment: string, words: string): Ans<object> {
  const edge = p === "instagram" ? "replies" : "comments";
  return send(ctx, { client, platform: p }, tokenOf(s, p), { method: "POST",
    path: `${comment}/${edge}`, form: { message: words } });
}

/** Hides or deletes a comment; reporting is not offered. */
export async function moderateOn(ctx: MetaCtx, client: string, s: Session,
  p: Plat, comment: string, action: "hide" | "delete" | "report"):
  Ans<object> {
  if (action === "report") return marketingRefuse("operation-not-offered",
    "no way to report a comment was read on Meta's pages");
  const w = { client, platform: p }, token = tokenOf(s, p);
  const r = action === "delete"
    ? await send(ctx, w, token, { method: "DELETE", path: comment })
    : await send(ctx, w, token, { method: "POST", path: comment, form:
      p === "instagram" ? { hide: true } : { is_hidden: true } });
  if (!r.ok) return r;
  return r.json.success === true ? marketingOk()
    : marketingRefuse("platform-error", "Meta did not confirm it");
}
