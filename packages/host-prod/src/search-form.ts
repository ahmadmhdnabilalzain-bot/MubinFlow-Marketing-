// The search order's form (LEDGER 5di, 4uk): the client's site address,
// the sector, the areas of the UAE the business serves and the goals,
// all picked from presets except the address. Filed once per order, as
// the content order's form is (social-form). It holds no price and no
// free text; the search order reads it for what to write and report.
import path from "node:path";
import { languagesOf } from "../../../tools/lib/social-languages.mjs";
import {
  marketingPositioningLines, type MarketingPositioning,
} from "@payroll/contract";
import {
  arabicAloneReady, fileRecords, recordSearchStep, startSearchOrder,
  type ServiceRecords,
} from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";

export const SEARCH_FORM = "search-form";

export const SEARCH_SECTORS = ["food", "retail", "health", "beauty",
  "property", "education", "hospitality", "automotive", "professional",
  "trades", "technology", "other"] as const;

/** The emirates and the best-known districts a search can aim at. */
export const SEARCH_AREAS = ["dubai", "abu-dhabi", "sharjah", "ajman",
  "umm-al-quwain", "ras-al-khaimah", "fujairah", "al-ain",
  "dubai-marina", "downtown-dubai", "business-bay", "jumeirah",
  "yas-island"] as const;

export const SEARCH_GOALS = ["calls", "enquiries", "bookings", "orders",
  "footfall", "ai-answers"] as const;

export type SearchForm = { site: string; sector: string;
  areas: string[]; goals: string[]; languages: ("en" | "ar")[] };
export type SearchFormInput = { site: string; sector: string;
  areas: string[]; goals: string[]; languages: string[] };

export type SearchFormCheck =
  | { ok: true; form: SearchForm }
  | { ok: false; code: "bad-site" | "bad-sector" | "no-area"
    | "bad-area" | "no-goal" | "bad-goal" | "no-language"
    | "arabic-not-ready" | "already-filed";
    field?: string; message: string };

const bad = (code: Extract<SearchFormCheck, { ok: false }>["code"],
  message: string, field?: string): SearchFormCheck =>
  ({ ok: false, code, message, ...(field ? { field } : {}) });

/** A host a caller lets through though it is not public (a test's own
 * machine); the production door passes none. */
export type Host = (hostname: string) => boolean;

/** The address as typed, made whole; null when it is not a public
 * site address (a name with a dot, http or https, no private host). */
export function cleanSite(said: string, allow?: Host): string | null {
  const t = said.trim().split(/\s+/)[0] ?? "";
  if (!t) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`);
    const h = u.hostname;
    const local = h === "localhost" || /^[\d.]+$/.test(h)
      || h.includes(":") || h.endsWith(".local");
    if (u.username) return null;
    return allow?.(h) || (h.includes(".") && !local) ? u.href : null;
  } catch { return null; }
}

const within = (xs: string[], all: readonly string[]) =>
  [...new Set(xs)].filter((x) => all.includes(x));

/** The checks: a public site, a sector, one to five areas of the UAE,
 * one to three goals,
   the client's language answer (5bf). Returns the record to file. */
export function checkSearchForm(i: SearchFormInput, allow?: Host):
SearchFormCheck {
  const site = cleanSite(i.site, allow);
  if (!site) return bad("bad-site", "give the address of your site",
    "site");
  if (!(SEARCH_SECTORS as readonly string[]).includes(i.sector)) {
    return bad("bad-sector", "choose your sector", "sector");
  }
  if (i.areas.length === 0) {
    return bad("no-area", "choose at least one area", "areas");
  }
  const areas = within(i.areas, SEARCH_AREAS);
  if (areas.length !== new Set(i.areas).size || areas.length > 5) {
    return bad("bad-area", "choose up to five of the areas offered",
      "areas");
  }
  if (i.goals.length === 0) {
    return bad("no-goal", "choose at least one goal", "goals");
  }
  const goals = within(i.goals, SEARCH_GOALS);
  if (goals.length !== new Set(i.goals).size || goals.length > 3) {
    return bad("bad-goal", "choose up to three of the goals offered",
      "goals");
  }
  let languages: ("en" | "ar")[];
  try { languages = languagesOf(i); } catch {
    return bad("no-language", "choose the language of the work",
      "languages");
  }
  // held before payment, never paid for and then left stuck (5bf)
  if (!languages.includes("en") && !arabicAloneReady()) {
    return bad("arabic-not-ready", "Arabic only is not ready yet: some "
      + "findings have no checked Arabic words. Choose English and Arabic, "
      + "or wait", "languages");
  }
  return { ok: true,
    form: { site, sector: i.sector, areas, goals, languages } };
}

/** The filed form of an order, or undefined. */
export async function readSearchForm(r: ServiceRecords, client: string,
  order: string): Promise<SearchForm | undefined> {
  return r.get<SearchForm>(SEARCH_FORM, `${client}/${order}`);
}

export type OnceRecords = ServiceRecords & { putIfAbsent?(
  collection: string, key: string, value: unknown): Promise<boolean> };

const gates = new Map<string, Promise<boolean>>();

async function fileOnce(r: OnceRecords, key: string, form: SearchForm) {
  if (r.putIfAbsent) return r.putIfAbsent(SEARCH_FORM, key, form);
  const run = (gates.get(key) ?? Promise.resolve(false)).catch(() => false)
    .then(async () => {
      if (await r.get(SEARCH_FORM, key)) return false;
      await r.put(SEARCH_FORM, key, form);
      return true;
    });
  gates.set(key, run);
  return run;
}

/** Files the form once: of two filings at once one wins, the other is
 * refused as already filed and the first stays. */
export async function writeSearchForm(r: OnceRecords, client: string,
  order: string, i: SearchFormInput, allow?: Host):
Promise<SearchFormCheck> {
  const c = checkSearchForm(i, allow);
  if (!c.ok) return c;
  const won = await fileOnce(r, `${client}/${order}`, c.form);
  return won ? c : bad("already-filed", "this order's form is already "
    + "filed");
}

/** Files the form and starts the monthly search order from it. The
 * filed form is the client's own brief and its read-back (once each);
 * payment still waits for the signed event. */
export async function fileSearchOrder(r: OnceRecords, client: string,
  order: string, i: SearchFormInput, allow?: Host,
  positioning?: MarketingPositioning): Promise<SearchFormCheck> {
  const w = await writeSearchForm(r, client, order, i, allow);
  if (!w.ok) return w;
  const { sector, areas, goals } = w.form;
  const rec = await startSearchOrder(r, client, order, w.form.site, true,
    { sector, areas, goals, ...(positioning
      ? { positioning: marketingPositioningLines(positioning) } : {}) },
  w.form.languages);
  for (const [step, proof] of [["brief", undefined],
    ["readback", "the search form was filed"]] as const) {
    if (!rec.done.includes(step)) {
      await recordSearchStep(r, client, order, step, proof);
    }
  }
  return w;
}

/** The records the form is filed in: the database on the production
 * host, else the service folder; none when neither is there. */
export function searchFormRecords(
  h: Pick<ProdHost, "db" | "time"> | undefined,
  env: Record<string, string | undefined> = process.env):
  OnceRecords | undefined {
  if (h) return pgRecords(h.db, h.time.iso);
  const f = env["MARKETING_SERVICE_FOLDER"] ?? env["MARKETING_RUN_FOLDER"];
  return f ? fileRecords(path.join(f, "service")) : undefined;
}
