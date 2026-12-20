// Where a website job stands, in six plain stages, worked out from
// what the job already holds. Nothing here is typed by a person.
export const STAGES = ["paid", "designing", "building", "checking",
  "ready", "live"] as const;
export type Stage = (typeof STAGES)[number];

export type StageFacts = {
  /** The job's own order is paid. */
  paid: boolean;
  /** Every document the build needs is signed off. */
  documentsIn: boolean;
  /** A build round exists. */
  built: boolean;
  /** The pre-launch check of that build passed. */
  checked: boolean;
  /** The live check of the connected site passed. */
  live: boolean;
};

export type StageRow = { stage: Stage; state: "done" | "current"
  | "next" };

/** The stage the job is in. Before payment it is still the first. */
export function stageOf(f: StageFacts): Stage {
  if (!f.paid) return "paid";
  if (f.live) return "live";
  if (f.built && f.checked) return "ready";
  if (f.built) return "checking";
  return f.documentsIn ? "building" : "designing";
}

/** The six rows, each done, current or next. */
export function timelineOf(f: StageFacts): StageRow[] {
  const at = STAGES.indexOf(stageOf(f));
  return STAGES.map((stage, i) => ({ stage, state: i < at
    || (stage === "paid" && f.paid) || (stage === "live" && f.live
      && i === at) ? "done" : i === at ? "current" : "next" }));
}

/** The day the order's period ends, when the order has one. */
export function expectedOn(period: { end: string } | null | undefined,
  f: StageFacts): string | null {
  return period && !f.live && /^\d{4}-\d{2}-\d{2}$/.test(period.end)
    ? period.end : null;
}

export type Staging = { url: string; pages: { path: string;
  lang: "en" | "ar" }[] };

type Page = { path: string; lang: string };

/** The private link of a build round, with one page per language. The
 * round may write a note after the address; only the address is kept,
 * and only when it is a web address. */
export function stagingOf(round: { stagingUrl: string;
  pages: Page[] } | null | undefined): Staging | null {
  const m = round?.stagingUrl.match(/https?:\/\/[^\s)]+/i);
  if (!round || !m) return null;
  let url: URL;
  try { url = new URL(m[0]); } catch { return null; }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const first = (lang: "en" | "ar") => round.pages
    .filter((p) => p.lang === lang)
    .sort((a, b) => a.path.length - b.path.length)[0];
  const pages = (["en", "ar"] as const).flatMap((lang) => {
    const p = first(lang);
    return p && p.path.startsWith("/") && !p.path.startsWith("//")
      ? [{ path: p.path, lang }] : [];
  });
  return { url: url.origin, pages };
}

/** The address of one page of the private link. */
export const stagingPage = (s: Staging, lang: "en" | "ar"): string =>
  s.url + (s.pages.find((p) => p.lang === lang)?.path
    ?? s.pages[0]?.path ?? "/");
