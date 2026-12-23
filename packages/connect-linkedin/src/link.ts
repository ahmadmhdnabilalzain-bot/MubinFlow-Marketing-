// Linking: the member's token is checked with LinkedIn, the Page it
// administers is found, the scopes it holds are compared with what
// the connector needs (when the application's id and secret are
// held) and the connection is kept with what is missing named. The
// token is sealed at once.
import {
  MarketingConnection, marketingData,
} from "@payroll/contract";
import {
  marketingHolds, marketingIsPlainText, marketingOk, marketingRefuse,
  type MarketingConnector,
} from "@payroll/marketing/marketing";
import type { Ans } from "./api";
import type { LiCtx } from "./ctx";
import { adminOf, byVanity, chooseOrg, missingOf, nameOf, scopesOf }
  from "./discover";
import { liRest } from "./link-rest";
import {
  forgetSecret, openSession, sealSession, type Session,
} from "./session";

type Links = Pick<MarketingConnector, "link" | "refresh" | "unlink"
  | "accountState" | "capabilities">;
const bad = (m: string) => marketingRefuse("invalid-input", m);

export async function now(ctx: LiCtx): Promise<string> {
  const t = await ctx.o.clock.now();
  return t.ok ? t.instant : "1970-01-01T00:00:00.000Z";
}

/** The label a link keeps: the client's words, the Page, and what is
 * missing. At most 200 characters. */
function label(given: string, name: string | undefined,
  missing: string[], known: boolean): string {
  const gap = missing.length ? ` | missing: ${missing.join(", ")}`
    : known ? "" : " | scopes not checked";
  const head = [given, name].filter(Boolean).join(" - ");
  return head.slice(0, Math.max(0, 200 - gap.length)) + gap;
}

type Found = { s: Session; missing: string[]; known: boolean };

async function inspect(ctx: LiCtx, client: string, token: string,
  want: { id?: string; org?: string }, keep?: Partial<Session>):
  Ans<Found> {
  ctx.known.add(token);
  const a = await adminOf(ctx, client, token);
  if (!a.ok) return a;
  // A company's page address names it by a word, not its number.
  const word = want.org && !/^urn:li:organization:\d+$/.test(want.org)
    ? want.org.slice("urn:li:organization:".length) : undefined;
  const named = word === undefined ? undefined
    : await byVanity(ctx, client, token, a.orgs, word);
  if (word !== undefined && !named) return bad(
    "this token belongs to another Page than the one entered");
  const pick = chooseOrg(a.orgs, named?.split(":")[3] ?? want.id);
  if (!pick.ok) return pick;
  if (word === undefined && want.org !== undefined
    && pick.org !== want.org) return bad(
    "this token belongs to another Page than the one entered");
  const orgName = await nameOf(ctx, client, token, pick.org);
  const scopes = await scopesOf(ctx, client, token);
  const s: Session = { v: 1, token, org: pick.org, ...keep,
    ...(orgName ? { orgName } : {}), ...(scopes ? { scopes } : {}) };
  return marketingOk({ s, missing: missingOf(scopes),
    known: scopes !== undefined });
}

/** Writes a connection record: new if no version, else replaced. */
export const keepOf = (ctx: LiCtx) => async (client: string,
  rec: unknown, version?: number) => {
  const w = version === undefined
    ? await ctx.o.store.create(client, "connection", rec)
    : await ctx.o.store.replace(client, "connection", rec, version);
  return w.ok ? marketingOk({ connection: rec as MarketingConnection })
    : bad(w.message);
};

/** Checks the link again and keeps the new state; with `token` the
 * link goes on under that token (a renewed one). */
export async function refreshWith(ctx: LiCtx, client: string,
  token?: string, refresh?: string) {
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  const c = await ctx.o.store.get(client, "connection", "linkedin");
  if (!c.ok) return bad("platform");
  const r = refresh ?? o.session.refresh;
  const f = await inspect(ctx, client, token ?? o.session.token,
    { org: o.session.org }, r ? { refresh: r } : {});
  if (!f.ok) return lapsed(ctx, client, c, f);
  const sealed = await sealSession(ctx, client, f.s);
  if (!sealed.ok) return sealed;
  const rec = { ...c.record, secretRef: sealed.ref, accountLabelData:
    label("", f.s.orgName, f.missing, f.known),
  updatedAt: await now(ctx) };
  const out = await keepOf(ctx)(client, rec, c.version);
  const gone = await forgetSecret(ctx, client, out.ok
    ? c.record.secretRef : sealed.ref);
  if (!gone.ok) return gone;
  return out.ok ? { ...out, missing: f.missing,
    linkedTo: { organization: f.s.orgName ?? null } } : out;
}

async function lapsed(ctx: LiCtx, client: string,
  c: { record: MarketingConnection; version: number },
  why: { ok: false; code: string; message: string }) {
  if (why.code === "token-lapsed") {
    await ctx.o.store.replace(client, "connection",
      { ...c.record, state: "lapsed", updatedAt: await now(ctx) },
      c.version);
  }
  return why as never;
}

export type In = Parameters<MarketingConnector["link"]>[2] & {
  organizationId?: string; expectedOrganization?: string };

/** Links with the token given; `extra` joins the sealed session. */
export async function linkWith(ctx: LiCtx, client: string, i0: unknown,
  extra: Partial<Session> = {}) {
  const i = i0 as In;
  const given = marketingData(200).refine(marketingIsPlainText)
    .safeParse(i?.accountLabelData);
  if (i?.platform !== "linkedin" || !given.success
    || typeof i.credential !== "string" || i.credential.length < 8) {
    return bad("platform, label or credential");
  }
  const f = await inspect(ctx, client, i.credential, {
    ...(i.organizationId ? { id: i.organizationId } : {}),
    ...(i.expectedOrganization ? { org: `urn:li:organization:${
      i.expectedOrganization}` } : {}) }, extra);
  if (!f.ok) return f;
  const sealed = await sealSession(ctx, client, f.s);
  if (!sealed.ok) return sealed;
  const old = await ctx.o.store.get(client, "connection", "linkedin");
  const rec = MarketingConnection.safeParse({ client,
    platform: "linkedin", wayIn: i.wayIn, state: "linked",
    accountLabelData: label(given.data, f.s.orgName, f.missing,
      f.known), secretRef: sealed.ref, consents: i.consents,
    updatedAt: await now(ctx),
    ...(i.wayIn === "client-key" ? { ownKey: { savedAt:
      await now(ctx), lastFour: i.credential.replace(/[^A-Za-z0-9]/g,
        "").slice(-4), lastTest: "passed" } } : {}) });
  if (!rec.success) {
    const gone = await forgetSecret(ctx, client, sealed.ref);
    return gone.ok ? bad("the connection fails its schema") : gone;
  }
  const out = await keepOf(ctx)(client, rec.data, old.ok ? old.version
    : undefined);
  const gone = await forgetSecret(ctx, client, out.ok
    ? (old.ok ? old.record.secretRef : undefined) : sealed.ref);
  if (!gone.ok) return gone;
  return out.ok ? { ...out, missing: f.missing, linkedTo:
    { organization: f.s.orgName ?? null } } : out;
}

/** The linking operations of the LinkedIn connector. */
export function liLinks(ctx: LiCtx): Links {
  const rest = liRest(ctx, keepOf(ctx));
  const gate = <F extends (...a: never[]) => unknown>(f: F) =>
    ((cap: unknown, ...a: unknown[]) => marketingHolds(cap, "link")
      ? (f as unknown as (...x: unknown[]) => unknown)(cap, ...a)
      : Promise.resolve(marketingRefuse("not-permitted",
        "the linking service alone links")));
  return { ...rest,
    link: gate((_c: unknown, client: string, i: unknown) =>
      linkWith(ctx, client, i)) as Links["link"],
    refresh: gate((_c: unknown, client: string) =>
      refreshWith(ctx, client)) as Links["refresh"],
    unlink: gate(rest.unlink) as Links["unlink"] };
}
