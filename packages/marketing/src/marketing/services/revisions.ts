// The client's revisions of a piece (LEDGER 4ez, step 12). A request is
// sorted by rules, then the classifier, else sent back to the client
// with the two choices. A minor change is one per piece; a full rework
// is once per piece and within a quarter of the period's pieces. Past
// that it is a new order, kept as an order for the operator with the
// piece and the reason. The kind is a field of the change record, and
// the package size is the one of the period's paid order, so
// the count is read from what was kept, never from memory.
<<<<<<< HEAD
import { MARKETING_PAST_ALLOWANCE_LINE } from "@payroll/contract";
import { marketingPrint } from "./consent-record";
import { marketingSentBackRow } from "./sent-back";
||||||| merged common ancestors
=======
import packages from "../../../../../org/packages.json";
>>>>>>> origin/claude/w-fourth-join
import { marketingCardRefusal } from "./card-words";
import { marketingPeriodHas } from "@payroll/contract";
import {
  classifyRequest, decideRevision, revisionsLeft, type Classifier,
  SOCIAL_REVISION_ROUNDS,
  type RevisionDecision, type RevisionKind, type RevisionState,
} from "@payroll/engine/marketing";
import type { MarketingStore, MarketingStoreOps } from "../ports";
import type { MarketingChanges } from "./changes";
import { marketingPaidOrder } from "./paid-order";
import { marketingGulfDay } from "./period-at";

/** The pieces of a package month (org/packages.json). */
function piecesOf(n: 1 | 2): number | undefined {
  const p = packages.packages.find((x) => x.id === `social-package-${n}`);
  return p && Object.values(p.perPeriod).reduce((a, b) => a + b, 0);
}

/** The period's revisions as kept: pieces in the paid order's package,
 * and the revisions used so far (changes of a piece, by their kind). */
export async function marketingRevisionState(
  store: Pick<MarketingStoreOps, "list">,
  client: string, period: string): Promise<RevisionState | null> {
  const posts = await store.list(client, "post",
    (p) => marketingPeriodHas(period, marketingGulfDay(p.dueAt))
      && p.state !== "removed");
  const changes = await store.list(client, "client-change",
    (c) => marketingPeriodHas(period, marketingGulfDay(c.at))
      && c.about.type === "piece");
<<<<<<< HEAD
  const plans = await store.list(client, "plan-approval",
    (a) => a.period === period);
  const answers = await store.list(client, "post-answer",
    (x) => x.givenBack);
  if (!posts.ok || !changes.ok || !plans.ok || !answers.ok) return null;
  // a change that left every part as it was costs no round
  const back = new Set(answers.records.map((r) => r.record.id));
||||||| merged common ancestors
  const plans = await store.list(client, "plan-approval",
    (a) => a.period === period);
  if (!posts.ok || !changes.ok || !plans.ok) return null;
=======
  const order = await marketingPaidOrder(store, client,
    { period, service: "organic-social" });
  // no paid order, no allowance: never a count of posts
  const pieces = order?.package ? piecesOf(order.package) : undefined;
  if (!posts.ok || !changes.ok || pieces === undefined) return null;
>>>>>>> origin/claude/w-fourth-join
  const used = changes.records.flatMap((r) => {
    const c = r.record;
    return c.revision !== undefined && c.about.type === "piece"
      && !back.has(c.id)
      ? [{ piece: c.about.post, kind: c.revision }] : [];
  });
  return { pieces, used };
}

/** What the client's page shows for one piece. */
export async function marketingRevisionsLeft(store: MarketingStore,
  client: string, period: string, piece: string) {
  const s = await marketingRevisionState(store, client, period);
  return s === null ? null : {
    ...revisionsLeft(s, piece, SOCIAL_REVISION_ROUNDS),
    pieces: s.pieces };
}

type Deps = { store: MarketingStore; changes: MarketingChanges;
  classifier?: Classifier; now?: () => string };

export type RevisionAsk = { client: string; period: string; piece: string;
  action: string; words: string; id: string; session: string;
  /** What the client chose, when the page asks for one kind; unset for
   * free text, which is sorted. */
  chosen?: RevisionKind; };

export type RevisionAnswer =
  | { ok: true; kind: RevisionKind }
  | { ok: false; code: "ask-client"; choices: ["minor", "full"];
    message: string }
  | { ok: false; code: "request-routing"; message: string;
    order: string; offer?: "new-piece" }
  | { ok: false; code: "unreadable" | "refused" | "card-number-refused";
    message: string };

/** Sorts, counts, and only then sends the piece back. */
export async function marketingRequestRevision(
  d: Deps, a: RevisionAsk): Promise<RevisionAnswer> {
  const card = marketingCardRefusal(a.words);
  if (card) return card;
  // the same request sent again is answered as it was, not counted anew
  const had = await d.store.get(a.client, "client-change", a.id);
  if (had.ok && had.record.revision !== undefined
    && had.record.wordsData === a.words && had.record.about.type === "piece"
    && had.record.about.action === a.action) {
    return { ok: true, kind: had.record.revision };
  }
  const c = a.chosen ? { kind: a.chosen }
    : await classifyRequest(a.words, d.classifier);
  if (c.kind === "ask-client") return { ok: false, code: "ask-client",
    choices: ["minor", "full"], message: (c as { question: string })
      .question };
  const s = await marketingRevisionState(d.store, a.client, a.period);
  if (s === null) return { ok: false, code: "unreadable",
    message: "the period's revisions cannot be read" };
  const v = decideRevision(s, a.piece, c.kind as RevisionKind,
    SOCIAL_REVISION_ROUNDS);
  if (!v.ok) return orderFor(d, a, c.kind as RevisionKind, v);
  let late: Extract<RevisionDecision, { ok: false }> | undefined;
  const r = await d.changes.ask({ client: a.client, id: a.id,
    session: a.session,
    about: { type: "piece", action: a.action }, revision: v.kind,
    wordsData: a.words }, async (tx) => {
    // counted again inside the write: another may have taken the last
    const now = await marketingRevisionState(tx, a.client, a.period);
    if (now === null) return "the period's revisions cannot be read";
    const still = decideRevision(now, a.piece, v.kind,
      SOCIAL_REVISION_ROUNDS);
    if (still.ok) return null;
    late = still;
    return still.message;
  });
  if (late) return orderFor(d, a, v.kind, late);
  return (r as { ok: boolean }).ok ? { ok: true, kind: v.kind }
    : { ok: false, code: "refused", message: String(
      (r as { message?: string }).message ?? "refused") };
}

/** Keeps a request past the allowance as an order for the operator, with
 * the refused piece and the reason; asking twice keeps one. */
async function orderFor(d: Deps, a: RevisionAsk,
  kind: RevisionKind, v: Extract<RevisionDecision, { ok: false }>):
  Promise<RevisionAnswer> {
  const w = await d.store.create(a.client, "revision-order", { id: a.id,
    client: a.client, period: a.period, piece: a.piece, kind,
    reason: v.reason, reasonData: v.message,
    wordsData: a.words, state: "open",
    at: (d.now ?? (() => new Date().toISOString()))() });
  // a change already taken on this very asking is that press again
  const taken = await d.store.list(a.client, "client-change", (c) =>
    c.about.type === "piece" && c.about.action === a.action);
  if (w.ok && !(taken.ok && taken.records.length)) {
    // one asking of one version is one row, however often pressed
    const same = marketingPrint(Buffer.from(a.action));
    await marketingSentBackRow(d.store, a.client, `past allowance ${same}`,
      "The client asks a change past what the package includes.", a.words,
      (d.now ?? (() => new Date().toISOString()))(),
      MARKETING_PAST_ALLOWANCE_LINE.en, true);
  }
  return w.ok || w.code === "exists" ? { ok: false, code: "request-routing",
    message: v.message, order: a.id,
    ...(v.offer ? { offer: v.offer } : {}) }
    : { ok: false, code: "refused", message: w.message };
}
