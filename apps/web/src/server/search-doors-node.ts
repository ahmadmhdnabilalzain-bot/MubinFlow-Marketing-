// The client's doors on the search order (LEDGER 4ry, 4sy): what the
// preview page shows of the change set, and the two acts the buttons
// make. Over the service's records, as the clock keeps them; the acts go
// through `recordSearchAct`, the one function that holds the rules
// (the reminder, silence, the revision rounds). Loaded by file address
// like search-start.ts.
import { marketingClientLine } from "@payroll/contract";
import { REVISION_ROUNDS, roundsOf } from "@payroll/engine/marketing";
import {
  queuedMessages, recordSearchAct, searchPreviewLink,
  type SearchOrder, type ServiceRecords,
} from "@payroll/marketing-worker-service";

export type Lang = "en" | "ar";
export type SearchView =
  | { found: false }
  | { found: true; id: string; site: string;
    state: "preparing" | "waiting" | "approved";
    approvedBy?: "client" | "silence"; canComment: boolean;
    revised: number; arabicShown: boolean; hours: number;
    items: { id: string; section: string; level: string; owner: string;
      title: string; fix: string; where: string[] }[];
    fix?: FixView;
    /** The delivered pack can be downloaded. */
    pack?: true;
    /** The filed monthly report, when it was sold. */
    report?: string };

/** The changes the client's own WordPress can make (LEDGER 4vy), as
 * they read them: now and as it will be, and the words of the buttons. */
export type FixView = { state: string; canAnswer: boolean;
  canUndo: boolean; left: number;
  changes: { title: string; field: string; before: string;
    after: string }[];
  words: Record<string, string> };

const COLLECTION = "search-order";

/** The delivered zip of an order, where it may leave: delivered, approved
 * by the client (or their silence) and paid (LEDGER 4kv). */
export async function searchPack(records: ServiceRecords, client: string,
  id: string): Promise<{ name: string; ref: string; approved: boolean;
  paid: boolean } | null> {
  const o = await records.get<SearchOrder>(COLLECTION, `${client}/${id}`);
  if (!o || o.client !== client || !o.done.includes("handover")
    || !o.zip?.ref) return null;
  return { name: o.zip.name, ref: o.zip.ref, paid: o.paid,
    approved: o.done.includes("client-approval") };
}

/** The order's own id from the piece parameter `search/<id>`. */
export const searchIdOf = (piece: string | undefined): string | null => {
  const m = /^search\/([\w.-]{1,64})$/.exec(piece ?? "");
  return m ? m[1]! : null;
};

const FIX_WORDS = ["title", "intro", "now", "will", "yes", "no", "undo",
  "state.offered", "state.yes", "state.applied", "state.declined",
  "state.rolledBack", "state.check", "state.rollbackAsked"] as const;
const FIX_STATE: Record<string, string> = { offered: "offered",
  yes: "yes", applied: "applied", declined: "declined",
  "rolled-back": "rolledBack", check: "check",
  "rollback-asked": "rollbackAsked" };
const show = (v: unknown): string => typeof v === "string" ? v
  : JSON.stringify(v);

/** What the client reads of the fixes offered on their own site. */
export function fixViewOf(o: SearchOrder, lang: Lang): FixView | undefined {
  const f = o.fix;
  if (!f || f.status === "none" || !f.shown) return undefined;
  const w = (id: string, vars = {}) =>
    marketingClientLine(`search-fix.${id}`, vars)[lang];
  return { state: FIX_STATE[f.status] ?? f.status,
    canAnswer: f.status === "offered", canUndo: f.status === "applied",
    left: f.left?.length ?? 0,
    changes: f.shown.map((c) => ({ title: c.title[lang], field: c.field,
      before: show(c.before), after: show(c.after) })),
    words: { ...Object.fromEntries(FIX_WORDS.map((k) => [k, w(k)])),
      left: w("left", { count: f.left?.length ?? 0 }) } };
}

/** What the client reads of their change set, in their language. */
export async function searchViewOf(records: ServiceRecords,
  client: string, id: string, lang: Lang): Promise<SearchView> {
  const o = await records.get<SearchOrder>(COLLECTION, `${client}/${id}`);
  if (!o || o.client !== client) return { found: false };
  const shown = o.done.includes("preview") && !!o.set;
  const pack = await searchPack(records, client, id);
  const approved = o.done.includes("client-approval");
  const state = approved ? "approved" : shown ? "waiting" : "preparing";
  return { found: true, id: o.id, site: o.site, state,
    ...(o.approvedBy ? { approvedBy: o.approvedBy } : {}),
    canComment: state === "waiting"
      && roundsOf(o.revised) < REVISION_ROUNDS,
    revised: roundsOf(o.revised),
    arabicShown: o.set?.arabicShown ?? false, hours: 48,
    items: state === "preparing" ? [] : (o.set?.items ?? []).map((i) => ({
      id: i.id, section: i.section, level: i.level, owner: i.owner,
      title: i.title[lang], fix: i.fix[lang],
      where: i.evidence.map((e) => e.url).slice(0, 5) })),
    ...(fixViewOf(o, lang) ? { fix: fixViewOf(o, lang)! } : {}),
    ...(pack?.approved && pack.paid ? { pack: true as const } : {}),
    ...(o.report ? { report: o.report.text } : {}) };
}

export type SearchAct = { kind: "approve" }
  | { kind: "comment"; text: string }
  | { kind: "fix"; answer: "yes" | "no" | "rollback" };

/** The client's act, kept by the one function that holds the rules. */
export function actOnSearch(env: Parameters<typeof recordSearchAct>[0],
  client: string, id: string, act: SearchAct) {
  return recordSearchAct(env, client, id, new Date().toISOString(), act);
}

/** The client's outbox lines, newest first, each with its link. */
export async function outboxOf(records: ServiceRecords, client: string,
  lang: Lang) {
  const all = await queuedMessages(records, client);
  return all.sort((a, b) => b.at.localeCompare(a.at)).map((m) => ({
    key: m.key, kind: m.kind, at: m.at, text: m[lang],
    ...(m.link ? { link: m.link } : {}) }));
}

export { searchPreviewLink };
