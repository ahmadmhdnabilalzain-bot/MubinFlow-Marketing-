// The client's sign-in with Threads (get-access-tokens and
// long-lived-tokens pages, read 2026-12-23): the address to send them
// to, the code exchanged for a one-hour token, that one for a 60-day
// token, then the connector's own `link`, which seals it. No token is
// put in a record or a message.
import {
  marketingHolds, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import type { Http } from "@payroll/marketing-connect-threads";
import { makeState, stateOk } from "./google-ads-state";
import {
  appOf, nowMs, redirectOk, type SignInDeps,
} from "./google-ads-signin";

export const THREADS_AUTHORIZE = "https://threads.com/oauth/authorize";
const TOKEN = "https://graph.threads.com/oauth/access_token";
const LONG = "https://graph.threads.com/access_token";
export const THREADS_SCOPES = ["threads_basic",
  "threads_content_publish", "threads_manage_insights"];
const MAX_BYTES = 200_000;

const no = (m: string) => marketingRefuse("invalid-input", m);

async function call(http: Http, req: { method: "GET" | "POST";
  url: string; form?: Record<string, string> }) {
  const body = req.form
    ? new TextEncoder().encode(new URLSearchParams(req.form).toString())
    : undefined;
  try {
    const r = await http({ method: req.method, url: req.url,
      maxBytes: MAX_BYTES, ...(body ? { body } : {}), headers: body
        ? { "content-type": "application/x-www-form-urlencoded" } : {} });
    const j = JSON.parse(new TextDecoder().decode(r.body)) as {
      access_token?: unknown };
    return r.status === 200 && typeof j.access_token === "string"
      && j.access_token.length >= 8 ? j.access_token : undefined;
  } catch { return undefined; }
}

const refused = () => marketingRefuse("platform-error",
  "Threads did not give a usable token; nothing was linked");

export function threadsSignIn(d: SignInDeps & { http: Http;
  connector: MarketingConnector }) {
  return {
    async address(client: string, i: any) {
      const app = await appOf(d);
      if (!app.ok) return app;
      const now = await nowMs(d);
      if (Number.isNaN(now) || !redirectOk(d, i?.redirectUri)
        || typeof i.seat !== "string") return no("redirect or seat");
      const q = new URLSearchParams({ client_id: app.id,
        redirect_uri: i.redirectUri, scope: THREADS_SCOPES.join(","),
        response_type: "code",
        state: makeState(app.secret, client, i.seat, now) });
      return { ok: true as const, url: `${THREADS_AUTHORIZE}?${q}` };
    },
    async complete(cap: unknown, client: string, i: any) {
      if (!marketingHolds(cap, "link")) return marketingRefuse(
        "not-permitted", "the linking service alone links");
      const app = await appOf(d);
      if (!app.ok) return app;
      if (!stateOk(app.secret, i?.state, client, i?.seat,
        await nowMs(d))) return no("the state is not one of this sign-in");
      if (i.error) return marketingRefuse("not-permitted",
        "the sign-in was refused at Threads");
      if (typeof i.code !== "string") return no("no code came back");
      const short = await call(d.http, { method: "POST", url: TOKEN,
        form: { client_id: app.id, client_secret: app.secret,
          code: i.code.replace(/#_$/, ""),
          grant_type: "authorization_code",
          redirect_uri: d.redirectUris[0]! } });
      if (!short) return refused();
      const q = new URLSearchParams({ grant_type: "th_exchange_token",
        client_secret: app.secret, access_token: short });
      const long = await call(d.http, { method: "GET",
        url: `${LONG}?${q}` });
      if (!long) return refused();
      return d.connector.link(cap as never, client, { platform:
        "threads", wayIn: "operator-app", credential: long,
      accountLabelData: i.accountLabelData ?? "threads",
      consents: i.consents } as never);
    },
  };
}
