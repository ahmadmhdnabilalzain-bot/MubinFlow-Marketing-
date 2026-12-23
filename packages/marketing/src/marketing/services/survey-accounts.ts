// The accounts a site links (LEDGER 4bl): every link in a page's
// header or footer to a social platform, a maps listing, a messaging
// number or an app store is the client's account, found by the host
// and kept with the page it was found on. For each profile the host
// keeps what its public page shows to anyone not signed in, marked
// observed with the day; where the page shows nothing, that is kept
// as "not visible without an account" and the profile still counts.
import {
  MARKETING_NOT_VISIBLE, MARKETING_SURVEY_LIMITS as LIM,
  MarketingPlatform, marketingAddressKey, marketingCountsIn,
  marketingLinkedAddress, marketingLinkedOf, marketingPostKindOf,
  type MarketingLinkedAccount, type MarketingPageRead,
  type MarketingProfileReading, type MarketingSiteReading,
} from "@payroll/contract";
import { marketingOk, marketingRefuse } from "../ports";
import { marketingKeepAll } from "./survey-keep";
import { marketingSurveyFigures } from "./survey-figures";
import type { SurveyPorts } from "./survey";

/** The accounts the readings link from header or footer, once each,
 * with the first page each was found on. */
export function marketingLinkedFrom(client: string, at: string,
  readings: readonly MarketingSiteReading[]): MarketingLinkedAccount[] {
  const found = new Map<string, MarketingLinkedAccount>();
  for (const r of readings) {
    for (const l of r.links) {
      if (l.place === "body") continue;
      const what = marketingLinkedOf(l.address);
      const address = marketingLinkedAddress(l.address);
      if (what === null || found.has(address.toLowerCase())) continue;
      found.set(address.toLowerCase(), { client, kind: what.kind,
        platform: what.platform, handle: what.handle, address,
        foundOn: r.address, place: l.place, foundAt: at,
        standing: "linked-from-the-site" });
    }
  }
  return [...found.values()].slice(0, LIM.accounts);
}

const COUNTS_LEAD = new RegExp("^[\\d.,kKmM\\s]+(followers|following|posts|"
  + "likes|subscribers|videos)[^-–]*[-–]\\s*", "i");
const NAME_END = / [(•|–-] |\s+\(@/;

/** The name and bio a profile page gives, as far as they are there. */
function textOf(r: MarketingPageRead, handle: string) {
  const name = (r.title.split(NAME_END)[0] ?? "").trim();
  const bio = r.description.replace(COUNTS_LEAD, "").trim();
  return { name: name === "" ? handle : name, bio: bio.slice(0, 400) };
}

/** What a profile's public page shows, as a record. A page that asked
 * for a sign-in, or showed nothing, is "not visible without an
 * account": the profile is still known. */
export function marketingProfileFrom(client: string, a:
  MarketingLinkedAccount, at: string,
r: MarketingPageRead | string): MarketingProfileReading {
  const base = { client, address: a.address, platform: a.platform,
    basis: "observed" as const, day: at.slice(0, 10), readAt: at };
  const none = { ...base, visible: false, name: "", bio: "", counts: [],
    latest: [], linkInBio: null };
  if (typeof r === "string") return { ...none, note: MARKETING_NOT_VISIBLE
    + ` (${r.slice(0, 120)})` };
  const counts = marketingCountsIn(`${r.description} ${r.title}`);
  const latest = r.posts.slice(0, 12).map((p) => ({
    kind: marketingPostKindOf(p.address) ?? "post",
    date: p.date.slice(0, 10), address: p.address }));
  const shown = !r.wall && (r.description !== "" || counts.length > 0
    || latest.length > 0 || r.headings.length > 0);
  if (!shown) return { ...none, note: MARKETING_NOT_VISIBLE };
  const host = new URL(a.address).hostname.replace(/^www\./, "");
  const out = r.links.find((l) => {
    try { return !new URL(l.address).hostname.endsWith(host)
      && marketingLinkedOf(l.address) === null && l.place !== "footer"; }
    catch { return false; }
  });
  return { ...base, visible: true, note: "", ...textOf(r, a.handle ?? ""),
    counts, latest, linkInBio: out?.address ?? null };
}

/** Keeps the accounts, reads each social profile's public page, and
 * the figures where a source can read. */
export async function marketingSurveyAccounts(ports: SurveyPorts,
  client: string, at: string, readings: readonly MarketingSiteReading[]) {
  const found = marketingLinkedFrom(client, at, readings);
  const was = await ports.store.list(client, "linked-account");
  // a standing the client or we set would be written over: stop here
  if (!was.ok) throw new Error("the linked accounts cannot be read");
  const old = new Map(was.records.map((r) =>
    [r.record.address, r.record.standing]));
  const rows = found.map((a) => ({ record: { ...a,
    standing: old.get(a.address) ?? a.standing },
  key: marketingAddressKey(a.address) }));
  await marketingKeepAll(ports.store, client, "linked-account", rows);
  await marketingShowToClient(ports, client, rows.map((r) => r.record));
  const profiles: MarketingProfileReading[] = [];
  for (const a of found.filter((x) => x.kind === "social"
    && x.handle !== null)) {
    const host = new URL(a.address).hostname.toLowerCase();
    const r = await ports.site.read(client, { addresses: [a.address],
      allowed: [host, host.replace(/^www\./, ""),
        `www.${host.replace(/^www\./, "")}`] });
    const one = r.ok ? r.reads[0] : undefined;
    profiles.push(marketingProfileFrom(client, a, at, one && "read" in one
      ? one.read : one && "refused" in one ? one.refused
        : r.ok ? "no answer" : r.message));
    if (MarketingPlatform.safeParse(a.platform).success) {
      await marketingSurveyFigures(ports, client, a.platform as never,
        a.handle!, at);
    }
  }
  await marketingKeepAll(ports.store, client, "profile-reading",
    profiles.map((p) => ({ record: p, key: marketingAddressKey(p.address) })));
  return { linked: found.length, profiles: profiles.length,
    visible: profiles.filter((p) => p.visible).length };
}

const PLATFORM_ID = ["instagram", "facebook", "tiktok", "x", "youtube",
  "linkedin", "snapchat", "google-business-profile"];

/** Puts the profiles the site links on the client's own set-up screen,
 * marked as found on the site, for the client to confirm; a platform the
 * client already gave a link for, or a profile set aside, is left. */
async function marketingShowToClient(ports: SurveyPorts, client: string,
  accounts: readonly MarketingLinkedAccount[]) {
  await ports.store.transaction(client, async (tx) => {
    const t = await tx.get(client, "intake", client);
    if (!t.ok) return marketingOk({});
    const links = [...t.record.socialLinks];
    for (const a of accounts) {
      if (a.standing === "set-aside" || !PLATFORM_ID.includes(a.platform)
        || links.some((l) => l.platform === a.platform)) continue;
      links.push({ platform: a.platform as never, url: a.address,
        source: "site" });
    }
    if (links.length === t.record.socialLinks.length) return marketingOk({});
    const w = await tx.replace(client, "intake", { ...t.record,
      socialLinks: links }, t.version);
    return w.ok ? marketingOk({}) : marketingRefuse("store-failed",
      w.message);
  });
}

/** The client has saved its platforms: a linked profile it kept is
 * confirmed, one it left out is "not the client's". */
export async function marketingAccountsConfirm(ports: SurveyPorts,
  client: string, links: readonly { platform: string; url: string }[]) {
  const l = await ports.store.list(client, "linked-account");
  if (!l.ok) return;
  const kept = new Set(links.map((x) => marketingLinkedAddress(x.url)
    .toLowerCase()));
  for (const r of l.records) {
    const a = r.record;
    if (a.kind !== "social") continue;
    const standing = kept.has(a.address.toLowerCase()) ? "confirmed"
      : "set-aside";
    if (standing !== a.standing) {
      await ports.store.replace(client, "linked-account", { ...a,
        standing }, r.version);
    }
  }
}
