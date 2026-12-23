// The calendars a client linked: their own sign-in, the lasting token
// sealed in the secrets store under their name, and a short-lived one
// kept in memory only. No token reaches a record, a log or a page.
import { createHash } from "node:crypto";
import {
  allCalendars, calendarAuthorizeUrl, exchangeCode, googleCalendar,
  outlookCalendar, refreshToken, type CalendarApp, type CalendarPort,
  type Linked, type Provider,
} from "@payroll/marketing-site-booking";
import type { ProdHost } from "./build";
import { toClient } from "./commerce-outbox";
import { originOf } from "./commerce-origin";
import { makeState, stateOk } from "./google-ads-state";
import { pgRecords } from "./kv";
import { TOKEN } from "./vault";
import { clientLine } from "../../../org/client-arabic/lines";

export const PROVIDERS: Provider[] = ["google", "outlook"];
export const PROVIDER_NAMES: Record<Provider, string> =
  { google: "Google Calendar", outlook: "Outlook" };
const MAKE = { google: googleCalendar, outlook: outlookCalendar };

/** `lost`: the grant is over and the client must sign in again. */
type Link = { ref: string; linkedAt: string; lost?: string };

const records = (h: ProdHost) => pgRecords(h.db, () => h.time.iso());
const key = (client: string, p: Provider) => `${client}/${p}`;
const linkOf = (h: ProdHost, client: string, p: Provider) =>
  records(h).get<Link | null>("calendar-link", key(client, p));

/** The operator's application for a provider, or null when not set. */
async function appOf(h: ProdHost, p: Provider):
Promise<CalendarApp | null> {
  const a = h.config.calendars[p];
  if (!a) return null;
  const [id, secret] = await Promise.all([h.vault.open(a.idSecret),
    h.vault.open(a.secretSecret)]);
  return id && secret ? { id, secret } : null;
}

export const calendarReturn = (h: ProdHost, p: Provider) =>
  `${originOf(h)}/client/commerce/calendar/${p}/return`;

/** A sign-in is finished only by the session that began it; its token
 * never travels to the provider. */
const seatOf = (p: Provider, session: string) => `${p}|${
  createHash("sha256").update(session).digest("base64url").slice(0, 22)}`;

export async function calendarSignIn(h: ProdHost, client: string,
  p: Provider, session: string): Promise<string | null> {
  const app = await appOf(h, p);
  if (!app || !originOf(h)) return null;
  return calendarAuthorizeUrl(p, { clientId: app.id,
    redirectUri: calendarReturn(h, p), state: makeState(app.secret,
      client, seatOf(p, session), h.time.ms()) });
}

async function keep(h: ProdHost, client: string, p: Provider,
  token: string) {
  const s = await h.ports.secrets.seal(client, { purpose: TOKEN,
    value: token });
  if (!s.ok) throw new Error(`the sign-in was not kept: ${s.code}`);
  const had = await linkOf(h, client, p);
  await records(h).put("calendar-link", key(client, p),
    { ref: s.ref, linkedAt: h.time.iso() });
  if (had) {
    await h.ports.secrets.forget(client, had.ref, h.capabilities.adapter);
  }
}

export async function calendarComplete(h: ProdHost, client: string,
  p: Provider, session: string, got: { state: string; code?: string }):
Promise<boolean> {
  const app = await appOf(h, p);
  if (!app || !got.code || !stateOk(app.secret, got.state, client,
    seatOf(p, session), h.time.ms())) return false;
  const t = await exchangeCode(h.calendarHttp, p, app, got.code,
    calendarReturn(h, p));
  if (!t.ok || !t.refresh) return false;
  await keep(h, client, p, t.refresh);
  return true;
}

export async function calendarUnlink(h: ProdHost, client: string,
  p: Provider) {
  const had = await linkOf(h, client, p);
  if (!had) return;
  await records(h).put("calendar-link", key(client, p), null);
  await h.ports.secrets.forget(client, had.ref, h.capabilities.adapter);
}

/** What the settings screen shows for each provider. */
export async function calendarView(h: ProdHost, client: string) {
  return Promise.all(PROVIDERS.map(async (p) => {
    const l = await linkOf(h, client, p);
    return { provider: p, name: PROVIDER_NAMES[p],
      offered: !!await appOf(h, p), linked: !!l && !l.lost,
      lost: !!l?.lost };
  }));
}

async function lost(h: ProdHost, client: string, p: Provider, l: Link) {
  await records(h).put("calendar-link", key(client, p),
    { ...l, lost: h.time.iso() });
  const name = PROVIDER_NAMES[p];
  await toClient(h, { id: `calendar-lost-${client}-${p}-${l.ref}`, client,
    subject: clientLine("commerce-owner.lostSubject", { name }).en,
    en: clientLine("commerce-owner.lostBody", { name }).en });
}

const caches = new WeakMap<ProdHost,
  Map<string, { access: string; until: number }>>();

/** A token good for now; throws when the calendar cannot be asked. */
async function access(h: ProdHost, client: string, p: Provider) {
  const cache = caches.get(h) ?? new Map();
  caches.set(h, cache);
  const l = await linkOf(h, client, p);
  if (!l || l.lost) throw new Error("no calendar is linked");
  const had = cache.get(l.ref);
  if (had && had.until > h.time.ms()) return had.access as string;
  const app = await appOf(h, p);
  const open = await h.ports.secrets.open(client, l.ref,
    h.capabilities.adapter);
  if (!app || !open.ok) throw new Error("the sign-in could not be opened");
  const t = await refreshToken(h.calendarHttp, p, app, open.value);
  if (!t.ok) {
    if (t.dead) await lost(h, client, p, l);
    throw new Error("the calendar gave no access");
  }
  // Microsoft hands a new lasting token at each use
  if (t.refresh && t.refresh !== open.value) {
    await keep(h, client, p, t.refresh);
  }
  const ref = (await linkOf(h, client, p))!.ref;
  cache.set(ref, { access: t.access,
    until: h.time.ms() + Math.max(0, t.lastsS - 60) * 1000 });
  return t.access;
}

/** The providers that are linked and still signed in. */
export async function linkedProviders(h: ProdHost, client: string) {
  const all = await Promise.all(PROVIDERS.map(async (p) => {
    const l = await linkOf(h, client, p);
    return l && !l.lost ? p : null;
  }));
  return all.filter((p): p is Provider => p !== null);
}

/** The client's calendars as one, or null when none is linked. */
export async function clientCalendar(h: ProdHost, client: string):
Promise<CalendarPort | null> {
  const linked: Linked = {};
  for (const p of await linkedProviders(h, client)) {
    linked[p] = MAKE[p](h.calendarHttp, () => access(h, client, p));
  }
  return Object.keys(linked).length ? allCalendars(linked) : null;
}
