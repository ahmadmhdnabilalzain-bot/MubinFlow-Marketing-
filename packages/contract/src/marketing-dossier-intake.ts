// What a client's older records hold, as facts of the profile (LEDGER
// 4zq): intake chats, signed briefs, forms and uploads of orders made
// before there was one profile. Each keeps where it came from.
import type { MarketingDossierArea } from "./marketing-dossier";
import type { MarketingDossierNewFact } from "./marketing-dossier-ops";

/** Where a question of the intake belongs. Fields not named here are
 * of the order (launch day, pages, budget), not of the client. */
const AREA: Record<string, MarketingDossierArea> = {
  offer: "business", business: "business", name: "business",
  names: "business", site: "link", social: "link", handles: "link",
  accounts: "link", buyer: "buyer", audience: "buyer", today: "today",
  annoys: "cost", whyUs: "difference", proof: "proof",
  notReady: "not-yet", feel: "brand", tone: "brand", brand: "brand",
  language: "language", languages: "language", contact: "reach",
  enquiries: "reach", licence: "business", tools: "business",
  areas: "business", domain: "link", never: "refusal",
  mustNot: "refusal", usages: "answer", goal: "business",
};

/** A field that is kept per client, or null when it is of the order. */
export const marketingDossierArea = (field: string) => AREA[field] ?? null;

import {
  marketingDossierOwnWords, type MarketingDossierChatSaid,
} from "./marketing-dossier-own.ts";

type Value = { value?: unknown };
type Line = { say: string; source?: string };
type Positioned = { buyer?: { who?: string; decides?: string;
  wants?: string }; today?: Line[]; cost?: Line[]; difference?: Line[];
  proof?: Line[]; notYet?: Line[] };

export type MarketingDossierIntake = MarketingDossierChatSaid & {
  prefilled?: Record<string, unknown> | undefined;
  floor?: Record<string, Value> | undefined;
  positioning?: Positioned | undefined;
  brandSource?: { kind?: string; colours?: { hex: string }[];
    fonts?: { name: string }[]; tone?: { note: string }[] } | undefined;
  sectorWords?: string | undefined;
  benchmarks?: { url?: string; handle?: string; like: string }[]
    | undefined;
};

type Ref = { kind: "chat" | "brief" | "form"; ref: string;
  product?: string | undefined;
  seat?: "account-manager" | "client-onboarding" | undefined };

function positioned(p: Positioned, make: (area: MarketingDossierArea,
  say: string, key?: string) => MarketingDossierNewFact) {
  const b = p.buyer;
  const buyer = b?.who ? [make("buyer", `${b.who}${b.decides
    ? `; decides: ${b.decides}` : ""}${b.wants ? `; wants: ${b.wants}`
    : ""}`, "positioning-buyer")] : [];
  const lists: [MarketingDossierArea, Line[] | undefined][] = [
    ["today", p.today], ["cost", p.cost], ["difference", p.difference],
    ["proof", p.proof], ["not-yet", p.notYet]];
  return [...buyer, ...lists.flatMap(([area, lines]) =>
    (lines ?? []).map((l) => make(area, l.say)))];
}

function branded(b: NonNullable<MarketingDossierIntake["brandSource"]>,
  make: (area: MarketingDossierArea, say: string, key?: string) =>
  MarketingDossierNewFact) {
  if (b.kind !== "existing") return [];
  const list = (label: string, key: string, xs: string[]) => xs.length
    ? [make("brand", `${label}: ${xs.join(", ")}`, key)] : [];
  return [...list("Brand colours", "colours",
    (b.colours ?? []).map((c) => c.hex)),
  ...list("Brand fonts", "fonts", (b.fonts ?? []).map((f) => f.name)),
  ...list("Brand tone", "brand-tone", (b.tone ?? []).map((t) => t.note))];
}

/** The facts an intake (chat, brief or form) holds about the client. */
export function marketingDossierOfIntake(i: MarketingDossierIntake,
  from: Ref): MarketingDossierNewFact[] {
  const make = (area: MarketingDossierArea, say: string, key?: string):
  MarketingDossierNewFact => ({ area, say, key, product: from.product,
    source: { kind: from.kind, ref: from.ref,
      ...(from.seat ? { seat: from.seat } : {}) } });
  const theirs = marketingDossierOwnWords(i);
  const floor = Object.entries(i.floor ?? {}).flatMap(([field, v]) => {
    const area = marketingDossierArea(field);
    const say = typeof v?.value === "string" ? v.value.trim() : "";
    return area && say && say.toLowerCase() !== "none"
      ? [make(area, say, field)] : [];
  });
  const said = [...floor.filter((f) => !i.prefilled?.[f.key ?? ""]),
    ...(i.sectorWords ? [make("business", i.sectorWords, "sector")] : []),
    ...(i.positioning ? positioned(i.positioning, make) : [])];
  return [...said.filter((f) => theirs(f.say)),
    ...(i.brandSource ? branded(i.brandSource, make) : []),
    ...(i.benchmarks ?? []).map((b) => make("answer",
      `Likes ${b.url ?? b.handle ?? "a named reference"}: ${b.like}`))];
}

type BriefBody = {
  positioning?: Positioned | undefined; sectorWords?: string | undefined;
  snapshot?: { business?: string; tradeName?: string;
    serviceLines?: string[] } | undefined;
  brandAndAssets?: { toneOfVoiceObserved?: string;
    forbiddenClaims?: string[] } | undefined;
  constraintsAndPermits?: { claimsRestrictions?: string[] } | undefined;
};

/** The facts a signed client brief holds. */
export function marketingDossierOfBrief(b: BriefBody, ref: string):
MarketingDossierNewFact[] {
  const make = (area: MarketingDossierArea, say: string | undefined,
    key?: string): MarketingDossierNewFact[] => say?.trim()
    ? [{ area, say, key, source: { kind: "brief", ref } }] : [];
  const forbidden = [...b.brandAndAssets?.forbiddenClaims ?? [],
    ...b.constraintsAndPermits?.claimsRestrictions ?? []];
  return [...make("business", b.snapshot?.business, "snapshot"),
    ...make("business", b.snapshot?.serviceLines?.join("; "), "services"),
    ...make("brand", b.brandAndAssets?.toneOfVoiceObserved, "tone"),
    ...forbidden.flatMap((x) => make("refusal", x)),
    ...marketingDossierOfIntake({ positioning: b.positioning,
      sectorWords: b.sectorWords }, { kind: "brief", ref })];
}
