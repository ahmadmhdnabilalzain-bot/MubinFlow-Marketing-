// The server's half of the client's sign-in with Google, from the
// OAuth 2.0 page for web server applications (read 2026-12-07): the
// address to send the client to, the exchange of the code that comes
// back, then `link`. The application's id and secret come through the
// Secrets port (purpose `platform-app`). The secret goes in the body of
// the exchange, never in an address; it is never logged or kept, and is
// scrubbed from every message.
import { randomBytes } from "node:crypto";
import {
  marketingHolds, marketingOk, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { send, type Ans } from "./call";
import { HOST, PLATFORM, type YtCtx } from "./ctx";
import { keepOf, youtubeLinks } from "./link";
import { NEEDS } from "./pages";
import { appOf, nowIso, renewAccess, openSession } from "./session";

type Link = Parameters<MarketingConnector["link"]>;
const STATE_MINUTES = 10;
const bad = (m: string) => marketingRefuse("invalid-input", m);

async function nowMs(ctx: YtCtx): Promise<number | undefined> {
  const ms = Date.parse(await nowIso(ctx));
  return Number.isNaN(ms) ? undefined : ms;
}

/** The sign-in operations. */
export function youtubeSignIn(ctx: YtCtx) {
  const keep = keepOf(ctx);
  const noteLapse = async (client: string, on: string) => {
    const c = await ctx.o.store.get(client, "connection", PLATFORM);
    if (c.ok) await keep(client, { ...c.record, lapsesOn: on }, c.version);
  };
  return {
    /** Where to send the client, and the `state` to check on return. */
    address: async (client: string, i: { redirectUri: string }):
    Ans<{ url: string; state: string }> => {
      if (!/^https:\/\/[^\s#]{1,400}$/.test(String(i?.redirectUri))) {
        return bad("redirect address");
      }
      const app = await appOf(ctx);
      if (!app.ok) return app;
      const at = await nowMs(ctx);
      if (at === undefined) return bad("the clock gave no time");
      const state = randomBytes(24).toString("base64url");
      await ctx.ledger.put(client, `state:${state}`, { shape: "",
        op: "state", steps: { at: String(at), redirect: i.redirectUri } });
      const q = new URLSearchParams({ client_id: app.id,
        redirect_uri: i.redirectUri, response_type: "code",
        scope: NEEDS.join(" "), access_type: "offline", state,
        include_granted_scopes: "true", prompt: "consent" });
      return marketingOk({ state, url: `${HOST.auth}?${q}` });
    },
    /** The code came back: exchange it for the tokens, then link. */
    complete: async (cap: Link[0], client: string, i: {
      state: string; code: string; accountLabelData: string;
      consents: Link[2]["consents"]; channelId?: string;
      expectedChannel?: string }) => {
      if (!marketingHolds(cap, "link")) return marketingRefuse(
        "not-permitted", "the linking service alone links");
      const seen = typeof i?.state === "string"
        ? await ctx.ledger.get(client, `state:${i.state}`) : undefined;
      const at = await nowMs(ctx);
      if (!seen || seen.steps.used || at === undefined
        || at - Number(seen.steps.at) > STATE_MINUTES * 60_000
        || typeof i.code !== "string" || i.code.length < 4
        || i.code.length > 2000) return bad("the state or code is not "
        + "one this sign-in made, or it has lapsed");
      seen.steps.used = "1";
      await ctx.ledger.put(client, `state:${i.state}`, seen);
      const app = await appOf(ctx);
      if (!app.ok) return app;
      const r = await send(ctx, { client, platform: PLATFORM }, "", {
        method: "POST", url: HOST.token, form: { code: i.code,
          client_id: app.id, client_secret: app.secret,
          redirect_uri: seen.steps.redirect!,
          grant_type: "authorization_code" } }, [app.secret, i.code]);
      if (!r.ok) return r;
      const a = r.json.access_token, ref = r.json.refresh_token;
      if (typeof a !== "string" || a.length < 8 || a.length > 4096) {
        return marketingRefuse("platform-error", "YouTube gave no usable "
          + "token");
      }
      ctx.known.add(a);
      if (typeof ref !== "string" || ref.length < 8) {
        return marketingRefuse("platform-error", "YouTube gave no refresh "
          + "token, so the link could not outlast the access token; the "
          + "client signs in again");
      }
      ctx.known.add(ref);
      const secs = Number(r.json.expires_in);
      const out: any = await youtubeLinks(ctx).link(cap, client, {
        platform: PLATFORM, wayIn: "operator-app", credential: a,
        accountLabelData: i.accountLabelData, consents: i.consents,
        refreshToken: ref, ...(secs > 0 ? { accessSeconds: secs } : {}),
        ...(typeof r.json.scope === "string" ? { scope: r.json.scope }
          : {}), ...(i.channelId ? { channelId: i.channelId } : {}),
        ...(i.expectedChannel ? { expectedChannel: i.expectedChannel }
          : {}) } as never);
      const left = Number(r.json.refresh_token_expires_in);
      if (!out.ok || !(left > 0)) return out;
      const lapsesOn = new Date(at + left * 1000).toISOString()
        .slice(0, 10);
      await noteLapse(client, lapsesOn);
      return { ...out, lapsesOn };
    },
    /** Whether the grant lapses within `withinDays`. The page gives a
     * refresh token an end only for time-based access; with none noted
     * it is not due. */
    due: async (client: string, withinDays: number):
    Ans<{ due: boolean; lapsesOn?: string }> => {
      const c = await ctx.o.store.get(client, "connection", PLATFORM);
      if (!c.ok) return marketingRefuse("not-linked", "no connection");
      const on = c.record.lapsesOn, at = await nowMs(ctx);
      if (at === undefined) return bad("the clock gave no time");
      const due = c.record.state === "lapsed" || (on !== undefined
        && Date.parse(on) - at <= withinDays * 86_400_000);
      return marketingOk({ due, ...(on ? { lapsesOn: on } : {}) });
    },
    /** Gets a new access token from the refresh token now. */
    renew: async (cap: Link[0], client: string) => {
      if (!marketingHolds(cap, "link")) return marketingRefuse(
        "not-permitted", "the linking service alone links");
      const o = await openSession(ctx, client);
      if (!o.ok) return o;
      const n = await renewAccess(ctx, client, o.session);
      return n.ok ? marketingOk({ renewed: true,
        ...(n.session.until ? { accessUntil: new Date(n.session.until)
          .toISOString() } : {}) }) : n;
    },
  };
}
