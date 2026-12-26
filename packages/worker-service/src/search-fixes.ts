// Applying search fixes through the access the client grants (LEDGER
// 5di, 4sm, 4kg). A fix is only ever a change the WordPress connector can
// make, for a site the client connected with their own application
// password: it is grounded in a finding of the audit, shown to the client
// as a diff first, applied only after their yes for exactly those
// changes, written to a log line by line, and rolled back when one does
// not go through. The connector is a port here (structural), so a test
// plants every fault. Tracking brand mentions in AI answers stays held:
// it needs live asks of answer engines, and no ranking is ever claimed.
import type { ChangeItem, ChangeSet as AuditSet, Words }
  from "./search-set";

type Json = Record<string, unknown>;
export type Refusal = { ok: false; code: string; message: string };
type Ans<T> = ({ ok: true } & T) | Refusal;

/** What a fix may change alone: each is one named field of one record,
 * and every one is shown first and needs the client's yes. */
export const FIXABLE = ["title", "meta-description", "heading",
  "alt-text", "internal-link", "redirect"] as const;
export type Kind = typeof FIXABLE[number];

/** Never touched, even when the client's login could: prices, products,
 * checkout, accounts, legal pages, forms, theme, plugins, settings. */
const NEVER = ["wp-admin", "wp-login", "checkout", "cart", "basket",
  "my-account", "account", "privacy", "terms", "returns", "refund",
  "cookie", "legal"];
const ANY = NEVER.join("|");
export const NEVER_PATHS = new RegExp(`^/(?:${ANY})(?:[/?#]|$)`, "i");

export type Change = { id: string; kind: Kind; field: string;
  target: { type: "page" | "post" | "media" | "redirect"; id: number };
  before: unknown; after: unknown; diff: string };
export type FixSet = { id: string; client: string; changes: Change[];
  digest: string; approval?: { by: string; at: string; digest: string } };
export type Step = { id: string; status: string; code?: string;
  message?: string };

/** The connector's calls this module uses; the real one fits as it is. */
export type FixDoor = {
  proposeChanges(client: string, input: Json): Promise<Ans<{ set: FixSet }>>;
  approveSet(client: string, input: { set: FixSet; by: string }):
  Promise<Ans<{ set: FixSet }>>;
  applyChanges(client: string, input: { set: FixSet }):
  Promise<Ans<{ steps: Step[]; done: boolean }>>;
  rollbackChanges(client: string, input: { setId: string;
    changeIds?: string[] }): Promise<Ans<{ steps: Step[]; done: boolean }>>;
};

export type Event = "proposed" | "approved" | "declined" | "applied"
  | "refused" | "skipped" | "rolled-back" | "rollback-refused";
export type LogLine = { at: string; client: string; fix: string;
  set: string; change?: string; event: Event; detail: string };
export type FixLog = { append(l: LogLine): Promise<void>;
  list(client: string, fix: string): Promise<LogLine[]> };

export function memoryFixLog(): FixLog {
  const rows: LogLine[] = [];
  return { async append(l) { rows.push({ ...l }); },
    async list(client, fix) {
      return rows.filter((r) => r.client === client && r.fix === fix)
        .map((r) => ({ ...r })); } };
}

export type FixPorts = { door: FixDoor; log: FixLog; now: () => string;
  id: () => string };

/** One fix the client may be asked about: the set and what each change
 * answers in the audit. */
export type Fix = { id: string; client: string; set: FixSet;
  findings: Record<string, string> };
export type Shown = { change: string; finding: string; title: Words;
  kind: string; field: string; before: unknown; after: unknown;
  diff: string };
export type Want = Json & { kind: Kind; finding: string; path?: string };

const log = (p: FixPorts, f: Fix, event: Event, detail: string,
  change?: string): Promise<void> => p.log.append({ at: p.now(),
  client: f.client, fix: f.id, set: f.set.id, event, detail,
  ...(change ? { change } : {}) });

const refuse = (code: string, message: string): Refusal => ({ ok: false,
  code, message });

/** Why a wish cannot be a fix, or null: it must be on the list, grounded
 * in a finding of this audit, and not on a page that is never touched. */
export function wantProblem(w: Want, items: ChangeItem[]): string | null {
  if (!FIXABLE.includes(w?.kind)) return `${String(w?.kind)} is not a `
    + "change a fix may make";
  if (!items.some((i) => i.id === w.finding)) return `${w.finding} is not `
    + "a finding of this audit";
  if (w.path !== undefined && (typeof w.path !== "string"
    || NEVER_PATHS.test(w.path))) return `${String(w.path)} is a page a `
    + "fix never touches";
  return null;
}

/** Reads the site, works the wishes out as a diff, writes nothing. */
export async function proposeFix(p: FixPorts, client: string,
  audit: AuditSet, wants: Want[]): Promise<Ans<{ fix: Fix;
    shown: Shown[] }>> {
  if (!Array.isArray(wants) || wants.length < 1) return refuse(
    "invalid-input", "wants: at least one change");
  for (const [n, w] of wants.entries()) {
    const why = wantProblem(w, audit.items);
    if (why) return refuse("not-a-fix", `change ${n + 1}: ${why}`);
  }
  const r = await p.door.proposeChanges(client, { changes: wants.map(
    ({ finding: _f, path: _p, ...q }) => q) });
  if (!r.ok) return r;
  const findings: Record<string, string> = {};
  r.set.changes.forEach((c, n) => { findings[c.id] = wants[n]!.finding; });
  const fix: Fix = { id: p.id(), client, set: r.set, findings };
  await log(p, fix, "proposed", `${r.set.changes.length} change(s) shown`);
  return { ok: true, fix, shown: shownOf(fix, audit) };
}

function shownOf(f: Fix, audit: AuditSet): Shown[] {
  return f.set.changes.map((c) => ({ change: c.id, kind: c.kind,
    finding: f.findings[c.id]!, field: c.field, before: c.before,
    after: c.after, diff: c.diff,
    title: audit.items.find((i) => i.id === f.findings[c.id])!.title }));
}

/** Records the client's yes for exactly these changes. */
export async function approveFix(p: FixPorts, client: string, fix: Fix,
  by: string): Promise<Ans<{ fix: Fix }>> {
  if (fix.client !== client) return refuse("invalid-input",
    "this fix belongs to another client");
  const r = await p.door.approveSet(client, { set: fix.set, by });
  if (!r.ok) return r;
  const next = { ...fix, set: r.set };
  await log(p, next, "approved", `approved by ${by}`);
  return { ok: true, fix: next };
}

export type Outcome = { done: boolean; rolledBack: boolean;
  needsCheck: boolean; steps: Step[]; rollback: Step[] };

/** Applies an approved fix one change at a time. The first change that
 * does not go through stops the run, and what this run wrote is put back
 * at once; if that does not complete either, the client is told to check. */
export async function applyFix(p: FixPorts, client: string,
  fix: Fix): Promise<Ans<Outcome>> {
  if (!fix.set.approval || fix.client !== client) {
    await log(p, fix, "declined", "no approval for this set");
    return refuse("not-approved", "the client has not said yes to this "
      + "set as it stands; show it and record their yes first");
  }
  const r = await p.door.applyChanges(client, { set: fix.set });
  if (!r.ok) {
    await log(p, fix, "refused", `${r.code}: ${r.message}`);
    return r;
  }
  for (const s of r.steps) await log(p, fix, s.status === "applied"
    ? "applied" : s.status === "skipped" ? "skipped" : "refused",
  s.message ?? s.status, s.id);
  if (r.done) return { ok: true, done: true, rolledBack: false,
    needsCheck: false, steps: r.steps, rollback: [] };
  return undo(p, client, fix, r.steps);
}

async function undo(p: FixPorts, client: string, fix: Fix,
  steps: Step[]): Promise<Ans<Outcome>> {
  const ids = steps.filter((s) => s.status === "applied"
    || s.status === "refused").map((s) => s.id);
  const b = await p.door.rollbackChanges(client, { setId: fix.set.id,
    changeIds: ids });
  const back = b.ok ? b.steps : [];
  const ok = b.ok && b.done;
  await log(p, fix, ok ? "rolled-back" : "rollback-refused", ok
    ? `${steps.filter((s) => s.status === "applied").length} applied `
    + "change(s) put back" : b.ok ? "stopped; check the site"
      : `${b.code}: ${b.message}`);
  return { ok: true, done: false, rolledBack: ok, needsCheck: !ok, steps,
    rollback: back };
}

/** The client's own request to undo a fix, in whole or by change. */
export async function rollbackFix(p: FixPorts, client: string, fix: Fix,
  changeIds?: string[]): Promise<Ans<{ done: boolean; steps: Step[] }>> {
  const b = await p.door.rollbackChanges(client, { setId: fix.set.id,
    ...(changeIds ? { changeIds } : {}) });
  if (!b.ok) {
    await log(p, fix, "rollback-refused", `${b.code}: ${b.message}`);
    return b;
  }
  for (const s of b.steps) await log(p, fix, s.status === "reverted"
    ? "rolled-back" : "rollback-refused", s.message ?? s.status, s.id);
  return { ok: true, done: b.done, steps: b.steps };
}

/** Every line written for a fix, oldest first. */
export const fixLog = (p: FixPorts, client: string, fix: Fix):
Promise<LogLine[]> => p.log.list(client, fix.id);

export type Mentions = { state: "held"; why: string; ranking: null;
  questions: number };

/** Brand-mention tracking in AI answers: held until the live asks run
 * (LEDGER 4sm). It asks nothing, and it never claims a ranking. */
export function trackMentions(input: { brand: string;
  questions: string[] }): Mentions {
  return { state: "held", ranking: null,
    questions: input.questions.length,
    why: "mentions are read by asking the answer engines live; that waits "
      + "for the recorded stand-in to be replaced, and no ranking is "
      + "claimed meanwhile" };
}
