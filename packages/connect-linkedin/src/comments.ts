// Comments waiting for an answer, replies, and deleting, from the
// Comments API page (read 2026-12-07). A comment is shown to the
// product as a conversation whose id is made from LinkedIn's own (a
// lower-case UUID); LinkedIn's identifiers are kept in the ledger and
// never taken from a caller. The page shows no paging for a list of
// comments, so one page is read, on the Page's latest 10 posts.
import { createHash } from "node:crypto";
import {
  marketingOk, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import {
  COMMENT, isPost, rl, send, type Ans, type Json,
} from "./api";
import type { LiCtx } from "./ctx";
import type { Session } from "./session";

type Conversation = Awaited<ReturnType<
  MarketingConnector["listConversations"]>> extends infer A
  ? A extends { ok: true; conversations: (infer C)[] } ? C : never : never;
const POSTS_LOOKED_AT = 10;
/** The most comments looked at for an answer of the Page's own. */
const CHECKS = 30;

/** A UUID made from LinkedIn's id, the same each time. */
export function uuidFor(...parts: string[]): string {
  const h = createHash("sha256").update(parts.join("|")).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-`
    + `8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

const list = async (ctx: LiCtx, client: string, s: Session, path: string,
  query?: string): Ans<{ rows: Json[] }> => {
  const r = await send(ctx, client, s.token, { method: "GET", path,
    ...(query ? { query } : {}) });
  return r.ok ? marketingOk({ rows: Array.isArray(r.json.elements)
    ? r.json.elements : [] }) : r;
};

/** The conversations waiting: top-level comments the Page has not
 * answered, on its latest posts. */
export async function waiting(ctx: LiCtx, client: string, s: Session):
  Ans<{ conversations: Conversation[] }> {
  const top = await list(ctx, client, s, "posts", `q=author&author=${rl(
    s.org)}&count=${POSTS_LOOKED_AT}&sortBy=CREATED`);
  if (!top.ok) return top;
  const out: Conversation[] = [];
  let checks = 0;
  for (const m of top.rows.filter((x) => isPost(x.id))) {
    const c = await list(ctx, client, s, `socialActions/${rl(m.id)}`
      + "/comments");
    if (!c.ok) return c;
    for (const k of c.rows) {
      if (k.parentComment || k.actor === s.org || !COMMENT.test(
        k.commentUrn) || typeof k.message?.text !== "string"
        || !k.message.text || checks >= CHECKS) continue;
      checks += 1;
      const kids = await list(ctx, client, s, "socialActions/"
        + `${rl(k.commentUrn)}/comments`);
      if (!kids.ok) return kids;
      if (kids.rows.some((r) => r.actor === s.org)) continue;
      const id = uuidFor(client, "linkedin", k.commentUrn);
      await ctx.ledger.put(client, `conv:${id}`, { shape: "", op: "conv",
        steps: { comment: k.commentUrn, post: m.id, id: String(k.id) } });
      out.push({ id, platform: "linkedin",
        textData: k.message.text.slice(0, 2000) });
    }
  }
  return marketingOk({ conversations: out });
}

/** What this connector listed for a conversation, or a refusal. */
export async function commentOf(ctx: LiCtx, client: string,
  conversation: unknown): Ans<{ comment: Record<string, string> }> {
  const e = typeof conversation === "string"
    ? await ctx.ledger.get(client, `conv:${conversation}`) : undefined;
  if (!e || !e.steps.comment || !e.steps.post) return marketingRefuse(
    "not-found", "no such conversation was listed for this client");
  return marketingOk({ comment: e.steps as Record<string, string> });
}

/** Replies to a comment, as the Page. */
export async function replyTo(ctx: LiCtx, client: string, s: Session,
  c: Record<string, string>, words: string): Ans<object> {
  const r = await send(ctx, client, s.token, { method: "POST",
    path: `socialActions/${rl(c.comment!)}/comments`, json: {
      actor: s.org, object: c.post, message: { text: words },
      parentComment: c.comment } });
  return r.ok ? marketingOk() : r;
}

/** Deletes a comment as the Page. The page does not say whose
 * comments a Page may delete: LinkedIn's answer is passed on. */
export async function deleteComment(ctx: LiCtx, client: string,
  s: Session, c: Record<string, string>): Ans<object> {
  const r = await send(ctx, client, s.token, { method: "DELETE",
    path: `socialActions/${rl(c.post!)}/comments/${rl(c.id!)}`,
    query: `actor=${rl(s.org)}` });
  return r.ok ? marketingOk() : r;
}
