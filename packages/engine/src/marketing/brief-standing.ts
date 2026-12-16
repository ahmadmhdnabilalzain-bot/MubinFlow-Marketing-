// The standing of a client brief, computed from the brief itself and
// never written by an agent: `complete`, or `awaiting-client` with the
// fields asked. A missing answer is a state, not a fault.
import { marketingLifecycleRow } from "./common";
import { MARKETING_LIFECYCLE } from "@payroll/contract";
import type { MarketingArtifactId } from "@payroll/contract";
import type { AssumedField } from "./brief-assumed";

/** One field the brief says "not known" at, and who is asked. */
export type BriefAsk = { field: string; notKnown: string; askedOf: string };

/** Where a brief stands: nothing asked, or what is still asked.
 * `assumed` lists what the agency assumed and the client is to confirm
 * or replace; it is absent when nothing is assumed. */
export type BriefStanding =
  | { standing: "complete"; assumed?: AssumedField[] }
  | { standing: "awaiting-client"; fields: BriefAsk[];
    assumed?: AssumedField[] };

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** The `notKnown` form: both words present, as a strict form has them. */
function asked(v: Record<string, unknown>): BriefAsk | null {
  return typeof v["notKnown"] === "string" && v["notKnown"] !== ""
    ? { field: "", notKnown: v["notKnown"],
      askedOf: typeof v["askedOf"] === "string" ? v["askedOf"] : "" }
    : null;
}

function walk(v: unknown, path: string, out: BriefAsk[]): void {
  if (Array.isArray(v)) {
    v.forEach((x, i) => walk(x, path === "" ? String(i) : `${path}.${i}`,
      out));
  } else if (isObject(v)) {
    const a = asked(v);
    if (a !== null) {
      out.push({ ...a, field: path });
      return;
    }
    for (const [k, x] of Object.entries(v)) {
      if (k !== "questionsForClient") {
        walk(x, path === "" ? k : `${path}.${k}`, out);
      }
    }
  }
}

/** Every "not known" of a brief body, with the path it stands at. The
 * section of questions is the answer to these, not one of them. */
export function marketingBriefAsks(body: unknown): BriefAsk[] {
  const out: BriefAsk[] = [];
  walk(body, "", out);
  return out;
}

/** The standing of a brief body: computed, never written. */
export function marketingBriefStanding(body: unknown): BriefStanding {
  const fields = marketingBriefAsks(body);
  return fields.length === 0 ? { standing: "complete" }
    : { standing: "awaiting-client", fields };
}

/** Whether two field paths are the same field, or one holds the other
 * (`people.approver` holds `people.approver.turnaroundWorkingDays`). */
export function marketingSameField(a: string, b: string): boolean {
  return a === b || a.startsWith(b + ".") || b.startsWith(a + ".");
}

/** The fields of the brief a document needs, from the lifecycle data. */
export function marketingNeedsFields(id: MarketingArtifactId):
readonly string[] {
  return marketingLifecycleRow(id)?.needsFields ?? [];
}

/** The fields a document waits for: those it needs that the brief
 * still says "not known" at. Empty means nothing holds it. */
export function marketingWaitsFor(id: MarketingArtifactId,
  unknown: readonly string[]): string[] {
  return marketingNeedsFields(id).filter((n) =>
    unknown.some((u) => marketingSameField(n, u)));
}

/** What waits for each question: the documents that need its field. */
export function marketingWhatWaits(field: string,
  ids: readonly MarketingArtifactId[]): MarketingArtifactId[] {
  return ids.filter((id) => marketingNeedsFields(id)
    .some((n) => marketingSameField(n, field)));
}

/** The fields the set-up screen already holds (`LEDGER.md` 4br). */
export const MARKETING_SETUP_FIELDS: readonly string[] = [
  "settings.offers", "settings.leads", "settings.focus",
  "settings.messages", "settings.comments", "settings.considerArabic",
];

function valueAt(body: unknown, path: string): unknown {
  let at: unknown = body;
  for (const k of path.split(".")) {
    if (!isObject(at) && !Array.isArray(at)) return undefined;
    at = (at as Record<string, unknown>)[k];
  }
  return at;
}

/** Why a question is refused, or null (`LEDGER.md` 4bp): its field is
 * already recorded from the site, profiles or licence (`recorded`, or
 * a known value in the brief) or is set on the set-up screen. */
export function marketingQuestionRefusal(field: string, body: unknown,
  recorded: readonly string[] = []): string | null {
  if (MARKETING_SETUP_FIELDS.some((f) => marketingSameField(f, field))) {
    return "already set on the set-up screen";
  }
  if (recorded.some((r) => marketingSameField(r, field))) {
    return "already recorded from the site, profiles or licence";
  }
  const v = valueAt(body, field);
  return v !== undefined && !(isObject(v) && asked(v) !== null)
    ? "already known in the brief" : null;
}

/** One question as the client sees it, with what waits for the answer. */
export type ClientQuestion = { field: string; group: string; ask: string;
  why: string; waits: MarketingArtifactId[] };

/** The brief's section 13, grouped. It is the agency's own working
 * list, not a form for the client (`LEDGER.md` 4le). Given `recorded`,
 * a question the host refuses (4bp) is left out. Each question has
 * the documents that wait for its answer (worked out from the
 * lifecycle data, never written by an agent). */
export function marketingQuestionsView(body: unknown,
  recorded?: readonly string[]):
  { group: string; questions: ClientQuestion[] }[] {
  const q = isObject(body) ? body["questionsForClient"] : undefined;
  const rows = isObject(q) && Array.isArray(q["questions"])
    ? (q["questions"] as Omit<ClientQuestion, "waits">[]) : [];
  const ids = Object.keys(MARKETING_LIFECYCLE) as MarketingArtifactId[];
  const by = new Map<string, ClientQuestion[]>();
  for (const r of rows) {
    if (recorded !== undefined
      && marketingQuestionRefusal(r.field, body, recorded) !== null) continue;
    const one = { ...r, waits: marketingWhatWaits(r.field, ids) };
    by.set(r.group, [...(by.get(r.group) ?? []), one]);
  }
  return [...by].map(([group, questions]) => ({ group, questions }));
}
