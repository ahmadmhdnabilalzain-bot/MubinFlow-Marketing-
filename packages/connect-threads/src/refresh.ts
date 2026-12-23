// Renewing a long-lived token (long-lived-tokens page, read
// 2026-12-23): `GET /refresh_access_token` with `th_refresh_token`
// gives a token for 60 more days. Only a token at least a day old and
// not yet ended can be renewed. The new one is sealed, the link points
// at it and says when it ends, and the old one is forgotten. A refusal
// does not end a link that still works: its reason is noted in the
// ledger and the next try is a day later. Only a token that has run
// out, or one Threads itself no longer takes, is `token-lapsed`.
import {
  marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import { send, nowMs } from "./call";
import { TOKEN_ROOT, type ThreadsCtx } from "./ctx";
import {
  forgetSecret, openSession, sealSession, type Session,
} from "./session";

const DAY = 86_400_000;
/** The page: a long-lived token is valid for 60 days. */
const LIFE = 60 * DAY;
const NOTE = "renewal:threads";
const AGAIN = "Threads would not renew the connection to your account. "
  + "Please link your Threads account again.";

/** When the token ends, as far as it is known (ms). */
function endOf(s: Session, lapsesOn: string | undefined): number {
  if (lapsesOn) return Date.parse(`${lapsesOn}T00:00:00Z`);
  return s.since ? s.since + LIFE : Number.POSITIVE_INFINITY;
}

/** Threads itself says the token is no longer good: asked of `/me`.
 * Anything else it answers is not taken for that. */
async function revoked(ctx: ThreadsCtx, client: string, token: string) {
  const r = await send(ctx, { client }, token, { method: "GET",
    path: "me", query: { fields: "id" } });
  return !r.ok && r.code === "token-lapsed";
}

const later = (end: number, why: string) => marketingRefuse(
  "platform-error", "Threads would not renew the connection yet. Your "
  + `account stays connected${Number.isFinite(end) ? ` until ${
    new Date(end).toISOString().slice(0, 10)}` : ""}, and we try again `
  + `tomorrow. (${why})`);

/** What a refused renewal means for the link. */
async function refused(ctx: ThreadsCtx, client: string, s: Session,
  end: number, now: number, why: string) {
  if (now >= end || await revoked(ctx, client, s.user)) {
    return marketingRefuse("token-lapsed", `${AGAIN} (${why})`);
  }
  await ctx.ledger.put(client, NOTE, { shape: "", op: "renewal",
    steps: { at: String(now), reason: why } });
  return later(end, why);
}

export async function refresh(ctx: ThreadsCtx, client: string) {
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  const c = await ctx.o.store.get(client, "connection", "threads");
  if (!c.ok) return marketingRefuse("not-linked", "no connection");
  const now = await nowMs(ctx);
  if (now === undefined) return marketingRefuse("platform-error",
    "the clock gave no time, so no call was made");
  const s = o.session;
  if (s.since !== undefined && now - s.since < DAY) {
    return marketingOk({ connection: c.record });
  }
  const end = endOf(s, c.record.lapsesOn);
  const last = (await ctx.ledger.get(client, NOTE))?.steps;
  if (last && now < end && now - Number(last.at) < DAY) {
    return later(end, String(last.reason));
  }
  const r = await send(ctx, { client }, s.user, { method: "GET",
    root: TOKEN_ROOT, path: "refresh_access_token",
    query: { grant_type: "th_refresh_token" } });
  if (!r.ok) return r.code !== "rate-limited"
    && /^Threads said: HTTP 4/.test(r.message)
    ? refused(ctx, client, s, end, now, r.message) : r;
  const token = r.json.access_token, secs = Number(r.json.expires_in);
  if (typeof token !== "string" || token.length < 8 || !(secs > 0)) {
    return marketingRefuse("platform-error", "Threads gave no usable "
      + "token");
  }
  ctx.known.add(token);
  const sealed = await sealSession(ctx, client,
    { ...s, user: token, since: now });
  if (!sealed.ok) return sealed;
  const rec = { ...c.record, secretRef: sealed.ref,
    lapsesOn: new Date(now + secs * 1000).toISOString().slice(0, 10),
    updatedAt: new Date(now).toISOString() };
  const w = await ctx.o.store.replace(client, "connection", rec,
    c.version);
  const gone = await forgetSecret(ctx, client, w.ok
    ? c.record.secretRef : sealed.ref);
  if (!w.ok) return marketingRefuse("platform-error", w.message);
  return gone.ok ? marketingOk({ connection: rec }) : gone;
}
