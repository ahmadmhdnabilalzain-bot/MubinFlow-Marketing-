// The hosting pack (LEDGER 5cr): one PDF for one client, holding only
// the steps of the companies they use. Values come from the client's
// own account and are never invented. Arabic is served only when its
// review record passes (LEDGER 4me); until then it is held.
import {
  marketingArabicRecordPasses, type MarketingArabicLine,
} from "@payroll/marketing-arabic-gate/record";
import { marketingGuideByNameServers, marketingProviderId, MARKETING_GUIDES }
  from "./guide";
import {
  marketingGuideArabicServed, type ArabicRecords,
} from "./guide-arabic";
import { MARKETING_ARABIC_RECORDS } from "./guide-records";
import { expandSteps, type PictureLoader } from "./guide-render";
import type { Guide, GuideRecord, Lang } from "./guide-types";
import {
  BEFORE, BLANK, CHECK, GET_SPACE, HELP, MAIL, MAIL_REPLY, PADLOCK_CPANEL, PADLOCK_OTHER,
  PADLOCK_PAGES, UNDO,
} from "./hosting-common";
import {
  ADD_TITLE, DOMAIN_AESERVER, DOMAIN_DU, DOMAIN_ETISALAT, DOMAIN_HOSTINGER,
  DOMAIN_OTHER, OPEN_TITLE, type OwnSteps,
} from "./hosting-domains";
import { existing, EXISTING_PAGES, OPEN_PAGES } from "./hosting-existing";
import { DOMAIN_PAGES, FILES } from "./hosting-files";
import { renderPack } from "./hosting-render";
import { PACK_LABELS } from "./hosting-labels";
import { WAIT_TEXTS } from "./hosting-wait";
import type { DomainCompany, PackInput, PackSection } from "./hosting-types";

const KNOWN: readonly DomainCompany[] = ["cloudflare", "godaddy", "tasjeel",
  "aeserver", "hostinger", "etisalat", "du"];
const OWN: Partial<Record<DomainCompany, OwnSteps>> = {
  hostinger: DOMAIN_HOSTINGER, etisalat: DOMAIN_ETISALAT,
  aeserver: DOMAIN_AESERVER };
const ASKED: Partial<Record<DomainCompany, typeof DOMAIN_DU>> = {
  du: DOMAIN_DU, other: DOMAIN_OTHER };

/** "e& (Etisalat)" is read by either of its two names. */
export const marketingPackCompany = (name: string): DomainCompany =>
  [name, ...name.split(/[()]/)].filter((x) => x.trim())
    .map((x) => marketingProviderId(x) as DomainCompany)
    .find((id) => KNOWN.includes(id)) ?? "other";

const DOMAIN = /^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;
const IPV4 = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;

export function marketingPackProblem(i: PackInput): string | undefined {
  if (!i.client.trim()) return "no client name";
  if (!DOMAIN.test(i.domain)) return "not a domain";
  if (!i.company.trim()) return "no company named";
  if (!/^[\w.-]+\.zip$/.test(i.zip)) return "the zip needs a .zip name";
  if (i.files === "cloudflare-pages") {
    return marketingPackCompany(i.company) === "cloudflare" ? undefined
      : "Cloudflare Pages needs the domain's name servers at Cloudflare";
  }
  // unknown address: the pages leave a blank; a wrong one is refused
  return i.ip === undefined || IPV4.test(i.ip) ? undefined
    : "that is not a server address";
}

export function marketingPackRecords(i: PackInput): GuideRecord[] {
  return [{ type: "A", name: "@", value: i.ip ?? BLANK, ttl: 14400 },
    { type: "CNAME", name: "www", value: i.domain, ttl: 14400 }];
}

/** The provider guide used for the pointing steps, when we hold one. */
function guideOf(i: PackInput): Guide | undefined {
  const id = marketingPackCompany(i.company);
  if (OWN[id] || ASKED[id]) return undefined;
  const byNs = id === "tasjeel"
    ? marketingGuideByNameServers(i.nameServers ?? []) : undefined;
  return byNs ?? MARKETING_GUIDES.find((g) => g.id === id);
}

const guidePart = (g: Guide | undefined, part: "open" | "add"):
  PackSection => ({ id: `${part}-guide-${g?.id}`, steps: [], guide: part,
  sources: (g?.sources ?? []).map((s) => s.url),
  title: part === "open" ? OPEN_TITLE : ADD_TITLE });

/** Opening the records, then the mail check, the old lines, the new. */
function pointing(i: PackInput):
  { check: PackSection[]; change: PackSection[] } {
  const id = marketingPackCompany(i.company);
  const pic: PackSection = id !== "cloudflare" ? MAIL : { ...MAIL,
    steps: MAIL.steps.map((s) => s.id !== "photo" ? s : { ...s,
      pic: { screen: "cloudflare.check-list", mark: "columns" } }) };
  if (i.files === "cloudflare-pages") {
    return { check: [OPEN_PAGES, pic],
      change: [EXISTING_PAGES, DOMAIN_PAGES] };
  }
  const asked = ASKED[id];
  if (asked) {
    return { check: [asked.ask, MAIL_REPLY], change: [asked.change] };
  }
  const g = guideOf(i);
  const own = OWN[id];
  return { check: [own?.open ?? guidePart(g, "open"), pic],
    change: [existing(id), own?.add ?? guidePart(g, "add")] };
}

/** The sections in order; a provider guide's steps are expanded at
 * render time. */
export function marketingPackSections(i: PackInput): PackSection[] {
  const padlock = i.files === "cloudflare-pages" ? PADLOCK_PAGES
    : i.files === "cpanel" ? PADLOCK_CPANEL : PADLOCK_OTHER;
  const { check, change } = pointing(i);
  const first = i.newSpace ? [GET_SPACE] : [];
  return [...first, BEFORE, ...check, FILES[i.files], ...change, padlock, CHECK, UNDO,
    HELP];
}

/** The new Arabic lines of the pack, each with its English. */
export function marketingPackArabicLines(): MarketingArabicLine[] {
  const all: PackSection[] = [GET_SPACE, BEFORE, MAIL, MAIL_REPLY,
    ...Object.values(FILES), DOMAIN_PAGES, OPEN_PAGES, EXISTING_PAGES,
    ...Object.values(OWN).flatMap((o) => [o.open, o.add]),
    ...Object.values(ASKED).flatMap((o) => [o.ask, o.change]),
    ...KNOWN.map(existing), PADLOCK_CPANEL, PADLOCK_OTHER, PADLOCK_PAGES, CHECK,
    UNDO, HELP];
  const seen = new Map<string, MarketingArabicLine>();
  const put = (id: string, t: { en: string; ar: string }) =>
    seen.set(t.en, seen.get(t.en) ?? { id, en: t.en, ar: t.ar });
  for (const s of all) {
    put(`${s.id}.title`, s.title);
    if (s.warn) put(`${s.id}.warn`, s.warn);
    if (s.message) put(`${s.id}.message`, s.message);
    for (const x of s.steps) put(`${s.id}.${x.id}`, x.text);
  }
  for (const [k, t] of Object.entries(PACK_LABELS)) put(`label.${k}`, t);
  WAIT_TEXTS.forEach((t, n) => put(`wait.${n}`, t));
  return [...seen.values()];
}

export type PackOptions = {
  pictures?: PictureLoader; arabicRecords?: ArabicRecords;
  /** Show unchecked Arabic, stamped DRAFT, for review only. */
  draft?: boolean;
  /** A font file as a data address, for the Arabic pages. */
  font?: string;
};
export type PackResult =
  | { ok: true; lang: Lang; html: string; draft: boolean;
    arabicHeld: number }
  | { ok: false; refusal: string };

export function marketingHostingPack(
  i: PackInput, lang: Lang, o: PackOptions = {},
): PackResult {
  const refusal = marketingPackProblem(i);
  if (refusal) return { ok: false, refusal };
  const recs = o.arabicRecords ?? MARKETING_ARABIC_RECORDS;
  const g = i.files === "cloudflare-pages" ? undefined : guideOf(i);
  const lines = marketingPackArabicLines();
  const passed = marketingArabicRecordPasses(recs["hosting"], lines)
    && (!g || marketingGuideArabicServed(g, recs));
  const held = lang === "ar" && !passed && !o.draft;
  const shown: Lang = held ? "en" : lang;
  const draft = lang === "ar" && !passed && o.draft === true;
  const steps = g ? expandSteps(g, i.domain, marketingPackRecords(i),
    shown) : [];
  const html = renderPack({ input: i, lang: shown,
    sections: marketingPackSections(i), guideSteps: steps, held, draft,
    ...(o.pictures ? { pictures: o.pictures } : {}),
    ...(o.font ? { font: o.font } : {}) });
  return { ok: true, lang: shown, html, draft,
    arabicHeld: lang === "ar" && !passed ? lines.length : 0 };
}
