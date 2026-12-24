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
  BEFORE, CHECK, HELP, MAIL, PADLOCK_CPANEL, PADLOCK_OTHER, PADLOCK_PAGES,
  UNDO,
} from "./hosting-common";
import {
  DOMAIN_DU, DOMAIN_ETISALAT, DOMAIN_HOSTINGER, DOMAIN_OTHER,
} from "./hosting-domains";
import { DOMAIN_PAGES, FILES } from "./hosting-files";
import { renderPack } from "./hosting-render";
import { PACK_LABELS } from "./hosting-labels";
import type { DomainCompany, PackInput, PackSection } from "./hosting-types";

const KNOWN: readonly DomainCompany[] = ["cloudflare", "godaddy", "tasjeel",
  "aeserver", "hostinger", "etisalat", "du"];
const OWN: Partial<Record<DomainCompany, PackSection>> = {
  hostinger: DOMAIN_HOSTINGER, etisalat: DOMAIN_ETISALAT, du: DOMAIN_DU,
  other: DOMAIN_OTHER };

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
  return IPV4.test(i.ip ?? "") ? undefined
    : "the server address from the client's hosting account is needed";
}

export function marketingPackRecords(i: PackInput): GuideRecord[] {
  return i.ip ? [{ type: "A", name: "@", value: i.ip, ttl: 14400 },
    { type: "CNAME", name: "www", value: i.domain, ttl: 14400 }] : [];
}

/** The provider guide used for the pointing steps, when we hold one. */
function guideOf(i: PackInput): Guide | undefined {
  const id = marketingPackCompany(i.company);
  if (OWN[id]) return undefined;
  const byNs = id === "tasjeel"
    ? marketingGuideByNameServers(i.nameServers ?? []) : undefined;
  return byNs ?? MARKETING_GUIDES.find((g) => g.id === id);
}

/** The sections in order; a provider guide stands for its own point
 * section (the steps are expanded at render time). */
export function marketingPackSections(i: PackInput): PackSection[] {
  const id = marketingPackCompany(i.company);
  const g = guideOf(i);
  const point: PackSection = i.files === "cloudflare-pages" ? DOMAIN_PAGES
    : OWN[id] ?? { id: `point-guide-${g?.id}`, steps: [], sources:
      (g?.sources ?? []).map((s) => s.url),
    title: DOMAIN_HOSTINGER.title };
  const padlock = i.files === "cloudflare-pages" ? PADLOCK_PAGES
    : i.files === "cpanel" ? PADLOCK_CPANEL : PADLOCK_OTHER;
  // Cloudflare's own record list, masked, beside the photo step
  const mail: PackSection = id !== "cloudflare" ? MAIL : { ...MAIL,
    steps: MAIL.steps.map((s) => s.id !== "photo" ? s : { ...s,
      pic: { screen: "cloudflare.check-list", mark: "columns" } }) };
  return [BEFORE, mail, FILES[i.files], point, padlock, CHECK, UNDO, HELP];
}

/** The new Arabic lines of the pack, each with its English. */
export function marketingPackArabicLines(): MarketingArabicLine[] {
  const all: PackSection[] = [BEFORE, MAIL, ...Object.values(FILES),
    DOMAIN_PAGES, DOMAIN_HOSTINGER, DOMAIN_ETISALAT, DOMAIN_DU,
    DOMAIN_OTHER, PADLOCK_CPANEL, PADLOCK_OTHER, PADLOCK_PAGES, CHECK,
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

/** The files a website delivery must hold before it goes out: the PDF
 * in every language the client chose. */
export function marketingHostingMissing(
  paths: readonly string[], languages: readonly Lang[] = ["en"],
): string[] {
  return languages.map((l) => `guide/hosting-${l}.pdf`)
    .filter((p) => !paths.includes(p));
}
