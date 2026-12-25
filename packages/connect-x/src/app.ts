// The application's client id and secret, opened for one call only,
// and one exchange at X's token address.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { send, type Ans } from "./call";
import type { XCtx } from "./ctx";

export async function appOf(ctx: XCtx): Ans<{ id: string; secret: string }> {
  const a = ctx.o.app;
  if (!a) return marketingRefuse("not-linked", "the application's client "
    + "id and secret (secret purpose platform-app) were not given");
  const [id, sec] = await Promise.all([
    ctx.o.secrets.open(a.holder, a.idRef, a.adapter),
    ctx.o.secrets.open(a.holder, a.secretRef, a.adapter)]);
  if (!id.ok || !sec.ok) return marketingRefuse("not-linked", "the "
    + "application's client id or secret could not be opened");
  ctx.known.add(sec.value);
  return marketingOk({ id: id.value, secret: sec.value });
}

export type Granted = { token: string; refresh?: string;
  expiresAt?: number };

/** One exchange at `2/oauth2/token`; the tokens in the answer are kept
 * out of every later message. A confidential client sends `Basic`. */
export async function exchange(ctx: XCtx, client: string,
  form: Record<string, string>, app: { id: string; secret: string },
  now: number): Ans<Granted> {
  const r = await send(ctx, { client }, "", { method: "POST",
    path: "2/oauth2/token", form, basic: app }, [app.secret]);
  // a 401 at the token address is our application, not the client's grant
  if (!r.ok) return r.code === "token-lapsed"
    ? marketingRefuse("platform-error", r.message) : r;
  const t = r.json.access_token, f = r.json.refresh_token;
  if (typeof t !== "string" || t.length < 8 || t.length > 4096) {
    return marketingRefuse("platform-error", "X gave no usable token");
  }
  ctx.known.add(t);
  if (typeof f === "string") ctx.known.add(f);
  const s = Number(r.json.expires_in);
  return marketingOk({ token: t, ...(typeof f === "string"
    ? { refresh: f } : {}), ...(s > 0 ? { expiresAt: now + s * 1000 }
    : {}) });
}
