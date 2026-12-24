// The `google-ads` platform on this host: a client signs in with Google
// (scope `adwords`), chooses which of the ad accounts their sign-in
// reaches is theirs to advertise from, and can disconnect. Reading
// spend goes through the read-only reader of `connect-google`. Posting,
// boosting and messages are not offered. The campaign is built by
// `google-ads-port.ts`.
import {
  marketingGuard, marketingHolds, marketingOk, marketingRefuse,
  MARKETING_WRITING_METHODS, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { MarketingConnection } from "@payroll/contract";
import {
  adsRead, googleReadSpend, makeFetchHttp,
} from "@payroll/marketing-connect-google";
import {
  iso, labelOf, openGads, PLATFORM, sealed, type GadsSession,
} from "./google-ads-session";
import { readerOptions, type GadsDeps } from "./google-ads-reader";

const bad = (m: string) => marketingRefuse("invalid-input", m);
const REVOKE = "https://oauth2.googleapis.com/revoke";

async function link(d: GadsDeps, client: string, i: any) {
  if (i?.platform !== PLATFORM || typeof i.credential !== "string"
    || i.credential.length < 8) return bad("platform or credential");
  const had = await chosenBefore(d, client);
  let s: GadsSession = { v: 1, refresh: i.credential, accounts: [] };
  const found = await accountsOf(d, client, s.refresh);
  if (!found.ok) return found;
  const usable = found.accounts.filter((a) => !a.manager);
  // an account that could not be read leaves the choice to the client
  const one = usable.length === 1 && !found.unread ? usable[0]!.id
    : undefined;
  const customer = usable.some((a) => a.id === had) ? had : one;
  s = { ...s, accounts: found.accounts, ...(customer ? { customer } : {}),
    ...(found.unread ? { unread: found.unread } : {}) };
  if (!usable.length) return bad("this Google sign-in reaches no ad "
    + "account of its own");
  const ref = await sealed(d, client, s);
  if (!ref.ok) return ref;
  const old = await d.store.get(client, "connection", PLATFORM);
  const rec = MarketingConnection.safeParse({ client, platform: PLATFORM,
    wayIn: i.wayIn, state: "linked", secretRef: ref.ref,
    consents: i.consents, updatedAt: await iso(d),
    accountLabelData: labelOf(s) });
  if (!rec.success) {
    await d.secrets.forget(client, ref.ref, d.adapter);
    return bad("the connection fails its schema");
  }
  const w = old.ok
    ? await d.store.replace(client, "connection", rec.data, old.version)
    : await d.store.create(client, "connection", rec.data);
  if (!w.ok) return bad(w.message);
  if (old.ok && old.record.secretRef) {
    await d.secrets.forget(client, old.record.secretRef, d.adapter);
  }
  await d.relinked?.(client);
  return marketingOk({ connection: rec.data });
}

/** The account chosen under the link being replaced, if it can be. */
async function chosenBefore(d: GadsDeps, client: string) {
  const c = await d.store.get(client, "connection", PLATFORM);
  if (!c.ok || !c.record.secretRef) return undefined;
  const o = await d.secrets.open(client, c.record.secretRef, d.adapter);
  try {
    return o.ok ? (JSON.parse(o.value) as GadsSession).customer : undefined;
  } catch { return undefined; }
}

/** The accounts the sign-in reaches, each with its name and money. */
async function accountsOf(d: GadsDeps, client: string, refresh: string) {
  const tmp = await d.secrets.seal(client, { purpose: "platform-token",
    value: refresh });
  if (!tmp.ok) return bad("the credential was not accepted");
  try {
    const reader = adsRead(readerOptions(d, tmp.ref, client));
    const all = await reader.accessible(client);
    if (!all.ok) return all;
    const accounts = [];
    let unread = 0;
    for (const id of (all as { customers: string[] }).customers
      .slice(0, 20)) {
      const r = await reader.structure(client, { customer: id });
      const me = r.ok ? (r.items as any[]).find((x) => x.id === id) : null;
      // one that cannot be read is left out and counted, never guessed
      if (!me) unread += 1;
      if (me) accounts.push({ id, name: String(me.name ?? ""),
        currency: String(me.currency ?? ""), manager: !!me.manager,
        timeZone: String(me.timeZone ?? "") });
    }
    return marketingOk({ accounts, unread });
  } finally { await d.secrets.forget(client, tmp.ref, d.adapter); }
}

/** What the client is told when a campaign could not be paused. */
export const NOT_PAUSED = "We could not stop your Google Ads campaigns, "
  + "so Google is still connected. In Google Ads, open Campaigns, choose "
  + "each campaign whose name starts “MubinFlow - Marketing” and press "
  + "Pause. Then disconnect here again.";

/** Google says the grant is gone, or the link already ended. */
async function dead(d: GadsDeps, client: string, state: string) {
  if (state === "lapsed") return true;
  const o = await openGads(d, client);
  if (!o.ok) return false;
  const r = await adsRead(readerOptions(d, o.ref, client, true))
    .accessible(client);
  return !r.ok && /sign-in lapsed/.test(r.message);
}

/** Disconnect: only when every campaign of ours answers paused is Google
 * told to revoke the sign-in and the sealed value forgotten. */
async function unlink(d: GadsDeps, client: string) {
  const o = await openGads(d, client);
  const c = await d.store.get(client, "connection", PLATFORM);
  if (!c.ok) return marketingRefuse("not-linked", "no connection");
  // a check that fails counts as not paused: the sign-in is then kept
  const running = await d.beforeUnlink?.(client).catch(() => 1) ?? 0;
  if (running > 0) {
    if (!await dead(d, client, c.record.state)) {
      return marketingRefuse("platform-error", NOT_PAUSED);
    }
    // nothing can pause them now: the client and the team are told
    await d.orphaned?.(client);
  }
  if (o.ok) {
    const http = d.http ?? makeFetchHttp(200_000);
    // a revoke Google does not answer still leaves us without the token
    await http({ method: "POST", url: REVOKE, headers: {
      "content-type": "application/x-www-form-urlencoded" }, body:
      new URLSearchParams({ token: o.session.refresh }).toString() })
      .catch(() => undefined);
  }
  const { secretRef, lapsesOn: _l, ...rest } = c.record;
  if (secretRef) {
    const f = await d.secrets.forget(client, secretRef, d.adapter);
    if (!f.ok) return marketingRefuse("platform-error", "the sealed "
      + "credential could not be forgotten");
  }
  const next = { ...rest, state: "revoked" as const,
    updatedAt: await iso(d) };
  const w = await d.store.replace(client, "connection", next, c.version);
  return w.ok ? marketingOk({ connection: next }) : bad(w.message);
}

/** The sign-in still works, or the link is marked as one that lapsed. */
async function refresh(d: GadsDeps, client: string) {
  const o = await openGads(d, client);
  if (!o.ok) return o;
  const r = await adsRead(readerOptions(d, o.ref, client, true))
    .accessible(client);
  if (r.ok) return marketingOk({ connection: o.record });
  // only Google's "invalid_grant" ends a link: no answer, a fault of
  // our application or an API refusal is tried again
  return marketingRefuse(/sign-in lapsed/.test(r.message)
    ? "token-lapsed" : "platform-error", r.message);
}

export function googleAdsConnector(d: GadsDeps):
{ connector: MarketingConnector } {
  const refused = (name: string) => async (...a: unknown[]) =>
    (MARKETING_WRITING_METHODS as readonly string[]).includes(name)
      && !marketingHolds(a[0], "worker")
      ? marketingRefuse("not-permitted", "the action worker alone writes")
      : marketingRefuse("operation-not-offered", `${name}: Google Ads `
        + "does not offer it here");
  const names = ["publish", "removePost", "read", "readResults",
    "readInvoices", "handleCallback", "reply", "moderate",
    "listConversations", ...MARKETING_WRITING_METHODS];
  const only = async (cap: unknown, run: () => Promise<unknown>) =>
    marketingHolds(cap, "link") ? run()
      : marketingRefuse("not-permitted", "the linking service alone links");
  const port = {
    ...Object.fromEntries(names.map((n) => [n, refused(n)])),
    link: (cap: unknown, c: string, i: unknown) =>
      only(cap, () => link(d, c, i)),
    unlink: (cap: unknown, c: string) => only(cap, () => unlink(d, c)),
    refresh: (cap: unknown, c: string) => only(cap, () => refresh(d, c)),
    accountState: async (client: string) => {
      const o = await openGads(d, client);
      if (!o.ok) return o;
      return marketingOk({ state: { client, platform: PLATFORM,
        paymentMethodPresent: false, restricted: false,
        checkedAt: await iso(d) } });
    },
    capabilities: async () => marketingOk({ capabilities: [] }),
    readSpend: async (client: string, input: any) => {
      const o = await openGads(d, client);
      if (!o.ok) return o;
      // only the account the client chose is ever read
      if (!o.session.customer) return bad("no ad account is chosen");
      const reader = adsRead(readerOptions(d, o.ref, client, true));
      return googleReadSpend(reader)(client, { ...input,
        account: o.session.customer });
    },
  };
  return { connector: marketingGuard(port as unknown as
    MarketingConnector, "invalid-input") };
}