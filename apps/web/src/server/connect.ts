// The client's sign-in with a platform, over the connectors' own
// sign-in halves: the address to send the client to, and what to do
// when the code comes back. Which connector owns which platform is the
// host's table; a platform whose connector is off or has no secret
// answers "not connected" by name. The linking capability is held
// here and nowhere else in the application.
import { createHash } from "node:crypto";
import type {
  MarketingLinkCapability,
} from "@payroll/marketing/marketing";
import {
  advertiserNumber, linkedinPage, namesNobody, tiktokHandle,
} from "./connect-names";

export type Said = { ok: false; code: string; message: string };
export type Went = { ok: true; url: string } | Said;
export type Done = { ok: true } | Said;

/** What the client is asked to agree to, kept with the link. */
export const CONSENT = "I allow the agency to read this account's "
  + "figures and to publish the posts I have approved.";
/** For advertising: reading, and nothing else. */
export const ADS_CONSENT = "I allow the agency to read this advertising "
  + "account's spend and results.";
/** The one advertising platform with a sign-in of its own, and the name
 * its return address carries. */
export const ADS_ACCOUNT = "tiktok-ads";
const ADS_RETURN = "tiktok-ads-account";

export interface ConnectDriver {
  /** The address to send the client to, or why not. */
  address(a: { client: string; platform: string; session: string;
    redirectUri: string; typed?: string }): Promise<Went>;
  /** The code came back: exchange it, link, or say why not. */
  complete(a: { client: string; platform: string; session: string;
    state: string; code?: string; error?: string; typed?: string }):
  Promise<Done>;
  /** Forgets the credential and revokes the link. */
  unlink(a: { client: string; platform: string }): Promise<Done>;
  /** The name the platform's return address carries: its connector. */
  returnId(platform: string): string;
  /** Why this platform cannot be signed in here, or null. */
  why(platform: string): string | null;
  /** Google Ads: the client's choice of account and their words. */
  gads?: GadsChoice;
  /** The typed address does not name the account the sign-in needs. */
  unnamed(platform: string, typed?: string): boolean;
}

export type GadsWordsIn = { finalUrl: string; keywords: string[];
  headlines: string[]; descriptions: string[]; wholeUae: boolean };
export type GadsView = { accounts: { id: string; name: string;
  currency: string }[]; customer?: string; words?: GadsWordsIn };
export type GadsChoice = {
  view(client: string): Promise<({ ok: true } & GadsView) | Said>;
  choose(client: string, customer: string, words: GadsWordsIn):
  Promise<Done>;
};

type Raw = { ok: boolean; code?: string; message?: string;
  url?: string };
type SignIn = {
  address(c: string, i: Record<string, unknown>): Promise<Raw>;
  complete(cap: unknown, c: string, i: Record<string, unknown>):
  Promise<Raw>;
};

/** The handle in an address the client typed: its last segment. */
export function handleOf(typed: string | undefined): string | undefined {
  if (!typed) return undefined;
  let path = typed;
  try { path = new URL(typed).pathname; } catch { /* a bare handle */ }
  const last = path.split("/").filter((s) => s !== "").pop();
  const h = last?.replace(/^@/, "").trim();
  return h && h.length <= 100 ? h : undefined;
}

/** A seat id for a state: made from the session, never the session. */
export const seatOf = (session: string) => createHash("sha256")
  .update(`seat:${session}`).digest("hex").slice(0, 40);

const fail = (r: Raw): Said => ({ ok: false, code: r.code ?? "other",
  message: String(r.message ?? "refused").slice(0, 300) });

/** What each connector's `complete` is given beyond the common part.
 * The seat goes to every one: those that bind it check it. */
function extras(id: string, platform: string, a: { session: string;
  typed?: string }): Record<string, unknown> {
  const seat = seatOf(a.session), typed = a.typed ?? "";
  if (id === "linkedin") {
    const page = linkedinPage(typed);
    return { seat, ...(page ? { expectedOrganization: page } : {}) };
  }
  const h = id === "tiktok" ? tiktokHandle(typed) : handleOf(a.typed);
  if (id === "meta") return { seat, ...(h ? platform === "facebook"
    ? { expectedPage: h } : { expectedHandle: h } : {}) };
  if (id === "tiktok" || id === "snapchat") {
    return { seat, ...(h ? { expectedHandle: h } : {}) };
  }
  return { seat };
}

/** A state sent out carries a mark of the session that asked for it,
 * so that no other session finishes the sign-in, whichever the
 * connector. */
const mark = (session: string, state: string) => createHash("sha256")
  .update(`bind:${session}:${state}`).digest("hex").slice(0, 32);

function bound(url: string, session: string): string {
  const u = new URL(url);
  const state = u.searchParams.get("state");
  if (state) {
    u.searchParams.set("state", `${state}.${mark(session, state)}`);
  }
  return u.toString();
}

/** The connector's own state, if this session asked for it. */
function unbound(state: string, session: string): string | undefined {
  const at = state.lastIndexOf(".");
  const own = state.slice(0, at);
  return at > 0 && state.slice(at + 1) === mark(session, own)
    ? own : undefined;
}

/** What the advertising sign-in's `complete` is given: the account the
 * client typed, the code if one came, and that the link only reads. */
function adsGiven(a: { session: string; typed?: string; code?: string }) {
  return { seat: seatOf(a.session), readOnly: true,
    advertiserId: advertiserNumber(a.typed ?? "") ?? "",
    ...(a.code ? { authCode: a.code } : {}) };
}

/** The driver over a host's sign-in halves. `signIns` and `owner` come
 * from the host (the connector of each platform, and its sign-in). */
export function connectDriver(o: { signIns: Partial<Record<string,
  unknown>>; owner: Record<string, string>;
  cap: MarketingLinkCapability; now: () => string;
  unlink: (client: string, platform: string) => Promise<Raw>;
  why?: (id: string) => string | null }): ConnectDriver {
  const of = (platform: string) => {
    const id = o.owner[platform];
    const all = id ? o.signIns[id] as SignIn & { ads?: SignIn }
      | undefined : undefined;
    return { id, si: platform === ADS_ACCOUNT ? all?.ads : all };
  };
  const refuse = (platform: string, id: string | undefined): Said => ({
    ok: false, code: "not-connected", message: id
      ? `not connected: connector:${id}${o.why?.(id)
        ? ` (${o.why(id)})` : ""}`
      : `not connected: no connector serves ${platform}` });
  return {
    gads: gadsChoice(o.signIns["google-ads"], o.cap,
      () => refuse("google-ads", "google-ads")),
    returnId: (p) => p === ADS_ACCOUNT ? ADS_RETURN : o.owner[p] ?? p,
    why: (p) => { const { id, si } = of(p);
      return si ? null : refuse(p, id).message; },
    unnamed: namesNobody,
    async address(a) {
      const { id, si } = of(a.platform);
      if (!si || !id) return refuse(a.platform, id);
      if (namesNobody(a.platform, a.typed)) return { ok: false,
        code: "bad-input", message: "the address does not name the "
          + "account" };
      const r = await si.address(a.client, { platform: a.platform,
        redirectUri: a.redirectUri, seat: seatOf(a.session) });
      return r.ok && r.url
        ? { ok: true, url: bound(r.url, a.session) } : fail(r);
    },
    async complete(a) {
      const { id, si } = of(a.platform);
      if (!si || !id) return refuse(a.platform, id);
      const state = unbound(a.state, a.session);
      if (!state) return { ok: false, code: "invalid-input",
        message: "this sign-in was not started in this session" };
      const ads = a.platform === ADS_ACCOUNT;
      const r = await si.complete(o.cap, a.client, { state,
        accountLabelData: (a.typed ?? a.platform).slice(0, 200),
        consents: [{ wording: ads ? ADS_CONSENT : CONSENT,
          givenAt: o.now() }],
        ...(ads ? adsGiven(a) : {
          ...(a.code ? { code: a.code } : {}),
          ...(a.error ? { error: a.error } : {}),
          ...extras(id, a.platform, a) }) });
      return r.ok ? { ok: true } : fail(r);
    },
    async unlink(a) {
      const r = await o.unlink(a.client, a.platform);
      return r.ok ? { ok: true } : fail(r);
    },
  };
}

function gadsChoice(signIn: unknown, cap: MarketingLinkCapability,
  off: () => Said): GadsChoice {
  const g = signIn as { accounts(c: string): Promise<Raw>;
    choose(cap: unknown, c: string, id: string, w: GadsWordsIn):
    Promise<Raw> } | undefined;
  return {
    async view(client) {
      if (!g) return off();
      const r = await g.accounts(client);
      return r.ok ? r as unknown as { ok: true } & GadsView : fail(r);
    },
    async choose(client, customer, words) {
      if (!g) return off();
      const r = await g.choose(cap, client, customer, words);
      return r.ok ? { ok: true } : fail(r);
    },
  };
}

/** A host with no platform sign-in says so, by name. */
export const noConnect = (why: string): ConnectDriver => ({
  returnId: (p) => p,
  why: () => why,
  unnamed: () => false,
  address: async () => ({ ok: false, code: "not-connected",
    message: why }),
  complete: async () => ({ ok: false, code: "not-connected",
    message: why }),
  unlink: async () => ({ ok: false, code: "not-connected",
    message: why }),
});

type Link = (cap: MarketingLinkCapability, client: string, i: {
  platform: string; wayIn: "operator-app"; credential: string;
  accountLabelData: string; consents: { wording: string;
    givenAt: string }[] }) => Promise<Raw>;

/** A scripted sign-in, for a development run and the browser tests:
 * the "provider" sends the client straight back with a code, and the
 * link is made through the connector port as a real one is. Nothing
 * leaves the machine, and the page says it is scripted. */
export function scriptedConnect(o: { link: Link;
  unlink: (client: string, platform: string) => Promise<Raw>;
  cap: MarketingLinkCapability; now: () => string }): ConnectDriver {
  const g = globalThis as unknown as { __mubinConnect?:
    Map<string, { client: string; platform: string; seat: string }> };
  const held = (g.__mubinConnect ??= new Map());
  return {
    gads: scriptedGads(),
    returnId: (p) => p,
    why: () => null,
    unnamed: () => false,
    async address(a) {
      const state = `scripted-${held.size + 1}-${seatOf(a.client)}`
        .slice(0, 60);
      held.set(state, { client: a.client, platform: a.platform,
        seat: seatOf(a.session) });
      const u = new URL(a.redirectUri);
      u.searchParams.set("code", "scripted-code");
      u.searchParams.set("state", state);
      return { ok: true, url: u.toString() };
    },
    async complete(a) {
      const x = held.get(a.state);
      held.delete(a.state);
      if (a.error || !x || x.client !== a.client
        || x.platform !== a.platform || x.seat !== seatOf(a.session)) {
        return { ok: false, code: "invalid-input", message: "the state "
          + "is not one this sign-in made, or it has been used" };
      }
      const r = await o.link(o.cap, a.client, { platform: a.platform,
        wayIn: "operator-app", credential: "scripted-token-0001",
        accountLabelData: (a.typed ?? a.platform).slice(0, 200),
        consents: [{ wording: CONSENT, givenAt: o.now() }] });
      return r.ok ? { ok: true } : fail(r);
    },
    async unlink(a) {
      const r = await o.unlink(a.client, a.platform);
      return r.ok ? { ok: true } : fail(r);
    },
  };
}

/** Two made-up accounts for a scripted run; the choice is kept in this
 * process only, and words are checked as the form asks for them. */
function scriptedGads(): GadsChoice {
  const g = globalThis as unknown as { __mubinGads?:
    Map<string, { customer: string; words: GadsWordsIn }> };
  const kept = (g.__mubinGads ??= new Map());
  return {
    view: async (client) => ({ ok: true, accounts: [
      { id: "1234567890", name: "Demo Bakery", currency: "AED" },
      { id: "2345678901", name: "Demo Bakery events", currency: "AED" }],
    ...kept.get(client) }),
    async choose(client, customer, words) {
      if (!words.finalUrl.startsWith("https://")
        || words.headlines.length < 3 || words.descriptions.length < 2
        || !words.keywords.length) {
        return { ok: false, code: "invalid-input", message: "words" };
      }
      kept.set(client, { customer, words });
      return { ok: true };
    },
  };
}
