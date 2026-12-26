// The website study of the intake chat (LEDGER 4lm step 2): when the
// client gives an address, the existing survey of the site
// (`survey.ts`) runs, and what it found becomes findings that the chat
// must put to the client. The study only states facts of the survey;
// what to ask, and in what words, is the agent's.
import { marketingUnread } from "./common";
import {
  MARKETING_STRONG_LOGO_HINTS, marketingAddressKey,
  type MarketingSiteFinding, type MarketingSiteReading,
  type MarketingWebsiteStudy,
} from "@payroll/contract";
import type { MarketingPorts } from "../ports";
import { marketingKeepRecord } from "./survey-keep";
import { marketingSiteSurvey, type SurveyOptions } from "./survey";
import { marketingChatClean } from "./intake-chat-fields";

type Ports = Pick<MarketingPorts, "store" | "site" | "clock"
  | "publicFigures">;
type Survey = Extract<Awaited<ReturnType<typeof marketingSiteSurvey>>,
  { ok: true }>;

/** Keeps the address as the client's website, which the survey reads. */
async function saveWebsite(ports: Ports, client: string, address: string,
  at: string) {
  return ports.store.transaction(client, async (tx) => {
    const held = await tx.get(client, "intake", client);
    if (marketingUnread(held)) return held as never;
    const base = held.ok ? held.record : { client, files: [],
      socialLinks: [], notesData: "", submittedAt: at };
    return marketingKeepRecord(tx, client, "intake",
      { ...base, website: address, submittedAt: at }, client);
  });
}

const find = (id: string, fact: string): MarketingSiteFinding =>
  ({ id, fact: marketingChatClean(fact) });

function logoFact(home: MarketingSiteReading | undefined): string {
  const l = marketingLogoFound(home);
  if (l.logoFound === "yes") return `A logo was found on the site: ${
    l.logoUrl}`;
  if (l.logoUrl) return `Only a weak hint of a logo (og:image): ${
    l.logoUrl}`;
  return l.logoFound === "no" ? "No logo was found on the home page."
    : "The survey did not look for a logo.";
}

/** The facts of a finished survey, as findings. */
export function marketingStudyFindings(s: Survey,
  home: MarketingSiteReading | undefined,
  forms: number): MarketingSiteFinding[] {
  const legal = s.survey.byKind.find((k) => k.kind === "legal")?.of ?? 0;
  const langs = s.survey.languages.join(", ") || "unknown";
  const title = home?.title ? `"${home.title}"` : "no title";
  return [
    find("text-plan", `The site has ${s.survey.total} pages `
      + `(${s.survey.read} read), in ${langs}; its home page is `
      + `${title} with ${home?.words ?? 0} words.`),
    find("legal-pages", legal > 0 ? `${legal} legal page(s) found.`
      : "No legal page found."),
    find("languages", `The site's languages are ${langs}.`),
    find("logo", logoFact(home)),
    find("contact-form", forms > 0 ? `${forms} page(s) carry a form.`
      : "No page of the site carries a form."),
    find("accounts", `${s.accounts.linked} social account(s) are linked `
      + "from the site."),
  ];
}

/** What the home page's logo hints say: yes (a strong hint, with the
 * address), no (looked, found none), unknown (not looked, or only the
 * weak og:image, whose address is kept). */
export function marketingLogoFound(home: MarketingSiteReading | undefined):
{ logoFound: "yes" | "no" | "unknown"; logoUrl?: string } {
  const hints = home?.logos;
  if (hints === undefined) return { logoFound: "unknown" };
  const isStrong = (h: { hint: string }) =>
    (MARKETING_STRONG_LOGO_HINTS as readonly string[]).includes(h.hint);
  // a logo in the header is the better copy; the icon is the fallback
  const strong = hints.find((h) => isStrong(h) && h.hint !== "icon")
    ?? hints.find(isStrong);
  if (strong) return { logoFound: "yes", logoUrl: strong.address };
  const weak = hints[0];
  return weak ? { logoFound: "unknown", logoUrl: weak.address }
    : { logoFound: "no" };
}

/** Saves the address, runs the survey and answers the study: read, or
 * not read with the survey's own words. Never throws. */
export async function marketingStudyOf(ports: Ports, client: string,
  address: string, opts: SurveyOptions = {}): Promise<MarketingWebsiteStudy> {
  const now = await ports.clock.now();
  const at = now.ok ? now.instant : new Date(0).toISOString();
  const why = (m: string): MarketingWebsiteStudy => ({ read: false,
    address, at, why: marketingChatClean(m),
    findings: [find("site-unread", `The site could not be read: ${
      marketingChatClean(m)}`)] });
  const w = await saveWebsite(ports, client, address, at);
  if (!w.ok) return why(w.message);
  const s = await marketingSiteSurvey(ports, client, opts);
  if (!s.ok) return why(s.message);
  const r = await ports.store.list(client, "site-reading");
  // a rival's or a directory's page is not the client's site
  const readings = r.ok ? r.records.map((x) => x.record)
    .filter((x) => !x.other) : [];
  const key = marketingAddressKey(address);
  const home = readings.find((x) => marketingAddressKey(x.address) === key)
    ?? readings[0];
  const forms = readings.filter((x) => x.forms > 0).length;
  return { read: true, address, at, pages: s.survey.total,
    pagesRead: s.survey.read, languages: s.survey.languages,
    byKind: s.survey.byKind.map((k) => ({ ...k })),
    homeTitle: marketingChatClean(home?.title ?? ""),
    homeWords: home?.words ?? 0,
    homeHeadings: (home?.headings ?? []).slice(0, 12)
      .map((h) => marketingChatClean(h.text)).filter(Boolean),
    linkedAccounts: s.accounts.linked, ...marketingLogoFound(home),
    findings: marketingStudyFindings(s, home, forms) };
}
