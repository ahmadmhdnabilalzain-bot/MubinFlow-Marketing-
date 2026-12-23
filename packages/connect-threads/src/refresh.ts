// Renewing a long-lived token (long-lived-tokens page, read
// 2026-12-23): `GET /refresh_access_token` with `th_refresh_token`
// gives a token for 60 more days. Only a token at least a day old and
// not yet ended can be renewed. The new one is sealed, the link points
// at it and says when it ends, and the old one is forgotten.
import {
  marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import { send, nowMs } from "./call";
import { TOKEN_ROOT, type ThreadsCtx } from "./ctx";
import { forgetSecret, openSession, sealSession } from "./session";

const DAY = 86_400_000;
const AGAIN = "Threads would not renew the connection to your account. "
  + "Please link your Threads account again.";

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
  const r = await send(ctx, { client }, s.user, { method: "GET",
    root: TOKEN_ROOT, path: "refresh_access_token",
    query: { grant_type: "th_refresh_token" } });
  if (!r.ok) return r.code !== "rate-limited"
    && /^Threads said: HTTP 4/.test(r.message)
    ? marketingRefuse("token-lapsed", `${AGAIN} (${r.message})`) : r;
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
