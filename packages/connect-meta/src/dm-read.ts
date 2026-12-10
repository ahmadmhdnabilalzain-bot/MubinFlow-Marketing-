// Reads the direct-message conversations of a Page or an Instagram
// account (Conversations API: GET /{page}/conversations, with
// platform=instagram for Instagram; the pages read 2026-12-10). Each
// is shown with a made id (a UUID); the platform's own ids stay in
// the ledger. The window is worked out from the person's last
// message, never taken from a caller.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import { send, isId, type Ans, type Json } from "./graph";
import { uuidFor } from "./comments";
import type { Session } from "./session";
import { windowVerdict } from "./dm-rules";

export type DmPlat = "instagram" | "facebook";
/** What a caller sees of one conversation. */
export type DmThread = {
  id: string; platform: DmPlat; textData: string; lastUserAt: string;
  windowOpen: boolean; windowClosesAt?: string; answered: boolean;
};
const CONV = /^[A-Za-z0-9_:=.-]{1,200}$/;
const LOOKED_AT = 25;
const FIELDS = "id,created_time,from{id}";

export const ownOf = (s: Session, p: DmPlat) =>
  p === "instagram" ? s.ig : s.page;

/** The time the clock gives, or undefined. */
export async function nowOf(ctx: MetaCtx): Promise<number | undefined> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : Number.NaN;
  return Number.isNaN(ms) ? undefined : ms;
}

export const noTime = () => marketingRefuse("platform-error",
  "the clock gave no time, so nothing was done");

type Msg = { id: string; at: number; from: string; text: string };
const msgOf = (m: Json): Msg | undefined => {
  const at = Date.parse(String(m.created_time));
  return isId(m.from?.id) && !Number.isNaN(at)
    ? { id: String(m.id), at, from: m.from.id,
      text: String(m.message ?? "") } : undefined;
};

/** The messages of a conversation, newest first. */
export async function messagesOf(ctx: MetaCtx, client: string,
  s: Session, p: DmPlat, conv: string): Ans<{ messages: Msg[] }> {
  if (!CONV.test(conv)) return marketingRefuse("invalid-input", "id");
  const r = await send(ctx, { client, platform: p }, s.pageToken, {
    method: "GET", path: conv, query: { fields:
      `messages.limit(10){${FIELDS},message}` } });
  if (!r.ok) return r;
  const list: Json[] = r.json.messages?.data ?? [];
  const ms = list.flatMap((m) => msgOf(m) ?? []);
  return marketingOk({ messages: ms.sort((a, b) => b.at - a.at) });
}

/** The latest message from the person, if any. */
export const lastFromPerson = (ms: Msg[], own: string) =>
  ms.find((m) => m.from !== own);

/** Conversations of the account, with the state of each window. */
export async function listDms(ctx: MetaCtx, client: string, s: Session,
  p: DmPlat): Ans<{ conversations: DmThread[] }> {
  const own = ownOf(s, p);
  if (!own) return marketingRefuse("not-linked", "no Instagram account "
    + "is linked");
  const now = await nowOf(ctx);
  if (now === undefined) return noTime();
  const r = await send(ctx, { client, platform: p }, s.pageToken, {
    method: "GET", path: `${s.page}/conversations`, query: {
      ...(p === "instagram" ? { platform: "instagram" } : {}),
      limit: LOOKED_AT, fields: "id,updated_time,participants,"
      + `messages.limit(10){${FIELDS},message}` } });
  if (!r.ok) return r;
  const out: DmThread[] = [];
  for (const c of (r.json.data ?? []) as Json[]) {
    const t = await threadOf(ctx, client, p, own, c, now);
    if (t) out.push(t);
  }
  return marketingOk({ conversations: out });
}

async function threadOf(ctx: MetaCtx, client: string, p: DmPlat,
  own: string, c: Json, now: number): Promise<DmThread | undefined> {
  if (typeof c.id !== "string" || !CONV.test(c.id)) return undefined;
  const ms = ((c.messages?.data ?? []) as Json[])
    .flatMap((m) => msgOf(m) ?? []).sort((a, b) => b.at - a.at);
  const last = lastFromPerson(ms, own);
  if (!last) return undefined;
  const v = windowVerdict(last.at, now);
  const id = uuidFor(client, p, "dm", c.id);
  await ctx.ledger.put(client, `dm:${id}`, { shape: "", op: "dm",
    steps: { platform: p, conv: c.id, user: last.from } });
  return { id, platform: p, textData: last.text.slice(0, 2000),
    lastUserAt: new Date(last.at).toISOString(), windowOpen: v.ok,
    ...(v.ok ? { windowClosesAt: v.closesAt } : {}),
    answered: ms[0]?.from === own };
}
