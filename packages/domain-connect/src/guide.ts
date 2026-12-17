// The set-up guide (LEDGER 4mb addendum): until providers accept our
// template, the client follows a guide for their own provider, filled
// with the exact record values. A provider with no checked guide gets
// a refusal, never a generic one. Pictures are slots: real screenshots
// are captured from our own accounts and named in the screens manifest.
import { GUIDE_AESERVER } from "./guide-aeserver";
import { GUIDE_CLOUDFLARE } from "./guide-cloudflare";
import { GUIDE_GODADDY } from "./guide-godaddy";
import { GUIDE_TASJEEL, GUIDE_TASJEEL_CPANEL } from "./guide-tasjeel";
import {
  HOLDING_LINES, marketingCommonServed, marketingGuideArabicServed,
  type ArabicRecords,
} from "./guide-arabic";
import { MARKETING_ARABIC_RECORDS } from "./guide-records";
import {
  renderGuide, type PictureLoader, type RenderedStep,
} from "./guide-render";
import type { Guide, GuideRecord, Lang } from "./guide-types";

export const MARKETING_GUIDES: readonly Guide[] = [GUIDE_CLOUDFLARE,
  GUIDE_GODADDY, GUIDE_TASJEEL, GUIDE_TASJEEL_CPANEL, GUIDE_AESERVER];

/** Names a client may use for a provider, to the provider's id. */
const ALIASES: Record<string, string> = { cloudflare: "cloudflare",
  godaddy: "godaddy", tasjeel: "tasjeel", tasjeelae: "tasjeel",
  aeserver: "aeserver", du: "du", etisalat: "etisalat", eand: "etisalat",
  "e&": "etisalat" };

export type GuideOptions = {
  /** The domain's name servers, to pick between a provider's guides. */
  nameServers?: readonly string[];
  /** Guides built by the tool; used only when reviewed. */
  extra?: readonly Guide[];
  /** The Arabic review records (LEDGER 4me); the filed ones by default. */
  arabicRecords?: ArabicRecords;
  /** Pictures for the steps (LEDGER 4nf): the masked screens. Without
   * it a step has a slot that names its screen. */
  pictures?: PictureLoader;
};
export type GuideResult =
  | { ok: true; guide: Guide; lang: Lang; html: string;
    steps: RenderedStep[]; screens: string[];
    /** Arabic was asked for and its record does not pass: the guide is
     * English, with the line that the Arabic one is being prepared
     * (only if that line's own record passes). */
    arabicHeld?: { line: string | null } }
  | { ok: false; refusal: string };

const key = (s: string) => s.trim().toLowerCase().replace(/[\s._]+/g, "");
export const marketingProviderId = (name: string): string =>
  ALIASES[key(name)] ?? key(name);

const hasNs = (ns: readonly string[], g: Guide) => ns.some((n) =>
  g.nameServers.some((s) => n === s || n.endsWith(`.${s}`)));

/** The guide whose name servers match, if any. */
export function marketingGuideByNameServers(
  ns: readonly string[], all: readonly Guide[] = MARKETING_GUIDES,
): Guide | undefined {
  return all.find((g) => hasNs(ns, g));
}

function pick(id: string, o: GuideOptions): Guide | undefined {
  const all = [...MARKETING_GUIDES, ...(o.extra ?? [])];
  const ns = o.nameServers ?? [];
  if (id === "tasjeel" && marketingGuideByNameServers(ns, all)) {
    return marketingGuideByNameServers(ns, all);
  }
  return all.find((g) => g.id === id);
}

const NAME = /^(@|[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9-]+)*)$/i;
const IPV4 = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
const HOST = /^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;

function badRecord(r: GuideRecord): string | undefined {
  if (!NAME.test(r.name)) return `${r.name} is not a record name`;
  if (r.type === "A" && !IPV4.test(r.value)) {
    return `${r.value} is not an IPv4 address`;
  }
  if (r.type === "CNAME" && !HOST.test(r.value)) {
    return `${r.value} is not a host name`;
  }
  return Number.isInteger(r.ttl) && r.ttl > 0 ? undefined : "bad TTL";
}

/** The guide for this provider, in this language, for these records. */
export function marketingSetupGuide(
  provider: string, domain: string, records: readonly GuideRecord[],
  lang: Lang, o: GuideOptions = {},
): GuideResult {
  const id = marketingProviderId(provider);
  const g = pick(id, o);
  if (!g) return { ok: false, refusal: `guide needed for ${provider}` };
  if (!g.checked) return { ok: false,
    refusal: `the guide for ${provider} is built but not yet checked` };
  if (lang === "ar" && g.built && g.arabicApproved !== true) {
    return { ok: false, refusal: `the Arabic of the guide for ${provider} `
      + "has not passed the Arabic check" };
  }
  if (!HOST.test(domain)) return { ok: false, refusal: "not a domain" };
  if (records.length === 0) return { ok: false, refusal: "no records" };
  const bad = records.map(badRecord).find(Boolean);
  if (bad) return { ok: false, refusal: bad };
  const recs = o.arabicRecords ?? MARKETING_ARABIC_RECORDS;
  if (lang === "ar" && !marketingGuideArabicServed(g, recs)) {
    const line = marketingCommonServed(recs) ? HOLDING_LINES.guide.ar : null;
    const r = renderGuide(g, domain, records, "en", line !== null,
      o.pictures);
    return { ok: true, guide: g, lang: "en", ...r, arabicHeld: { line } };
  }
  const r = renderGuide(g, domain, records, lang, false, o.pictures);
  return { ok: true, guide: g, lang, ...r };
}

/** Every picture the guides need, for the person capturing them. */
export function marketingScreensManifest(
  all: readonly Guide[] = MARKETING_GUIDES,
): string {
  const out = ["# Screens needed", "", "Real screenshots only, taken from "
    + "our own accounts. Do not invent or generate screens.", ""];
  for (const g of all) {
    out.push(`## ${g.provider.en} (${g.id})`, "");
    out.push("| Screen id | Step | The screen must show | Source page |",
      "| --- | --- | --- | --- |");
    for (const s of g.steps) {
      out.push(`| ${g.id}.${s.id} | ${s.id} | ${s.screen} | `
        + `${g.sources[s.source]?.url} |`);
    }
    out.push("");
  }
  return out.join("\n");
}
