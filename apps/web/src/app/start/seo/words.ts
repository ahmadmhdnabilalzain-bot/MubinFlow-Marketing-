// The words of the search form's page, English and Arabic. They are the
// client store's group `search` (org/client-arabic, LEDGER 4me): no
// Arabic is written here, and the Arabic is shown once the group's gate
// record passes (until then the client reads the English).
import { marketingClientLine } from "@payroll/contract";

type L = "en" | "ar";
export type Pair = Record<L, string>;

const pair = (id: string): Pair => {
  const l = marketingClientLine(`search.${id}`);
  return { en: l.en, ar: l.ar };
};
const pairs = (kind: string, ids: readonly string[]):
  [string, Pair][] => ids.map((i) => [i, pair(`form.${kind}.${i}`)]);

/** The choices; the same ids the host checks the form against. */
export const SECTOR_IDS = ["food", "retail", "health", "beauty",
  "property", "education", "hospitality", "automotive", "professional",
  "trades", "technology", "other"] as const;
export const AREA_IDS = ["dubai", "abu-dhabi", "sharjah", "ajman",
  "umm-al-quwain", "ras-al-khaimah", "fujairah", "al-ain",
  "dubai-marina", "downtown-dubai", "business-bay", "jumeirah",
  "yas-island"] as const;
export const GOAL_IDS = ["calls", "enquiries", "bookings", "orders",
  "footfall", "ai-answers"] as const;

export const SECTORS = pairs("sector", SECTOR_IDS);
export const AREAS = pairs("area", AREA_IDS);
export const GOALS = pairs("goal", GOAL_IDS);

const PLAIN = ["title", "lead", "site", "sector", "areas", "goals",
  "language", "send",
  "done", "doneBody", "price", "month", "pay", "payWait", "none"];
const ERRORS = ["bad-site", "bad-sector", "no-area", "bad-area", "no-goal",
  "bad-goal", "arabic-not-ready", "already-filed", "too-many", "other"];

/** The page's words by key; a refusal's key is its code. */
export const W: Record<string, Pair> = {
  ...Object.fromEntries(PLAIN.map((k) => [k, pair(`form.${k}`)])),
  ...Object.fromEntries(ERRORS.map((k) => [k, pair(`form.err.${k}`)])) };
