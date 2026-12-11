// The client's revisions of a piece (LEDGER 4ez, step 12). A request is
// sorted by rules, then the classifier, else sent back to the client
// with the two choices. A minor change is one per piece; a full rework
// is once per piece and within a quarter of the month's pieces. Past
// that it is a change order. The kind is kept in front of the client's
// words, so the count is read from what was kept, never from memory.
import {
  classifyRequest, decideRevision, revisionsLeft, type Classifier,
  type RevisionKind, type RevisionState,
} from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports";
import type { MarketingChanges } from "./changes";

const TAG = /^\[(minor|full)\] /;
const tagged = (kind: RevisionKind, words: string) =>
  `[${kind}] ${words}`.slice(0, 2000);

/** The month's revisions as kept: pieces in the package, and the
 * revisions used so far (changes of a piece the client asked for). */
export async function marketingRevisionState(store: MarketingStore,
  client: string, month: string): Promise<RevisionState | null> {
  const posts = await store.list(client, "post",
    (p) => p.dueAt.startsWith(month) && p.state !== "removed");
  const changes = await store.list(client, "client-change",
    (c) => c.at.startsWith(month) && c.about.type === "piece");
  if (!posts.ok || !changes.ok) return null;
  const used = changes.records.flatMap((r) => {
    const m = TAG.exec(r.record.wordsData);
    return m && r.record.about.type === "piece"
      ? [{ piece: r.record.about.post, kind: m[1] as RevisionKind }] : [];
  });
  return { pieces: posts.records.length, used };
}

/** What the client's page shows for one piece. */
export async function marketingRevisionsLeft(store: MarketingStore,
  client: string, month: string, piece: string) {
  const s = await marketingRevisionState(store, client, month);
  return s === null ? null : { ...revisionsLeft(s, piece),
    pieces: s.pieces };
}

export type RevisionAsk = { client: string; month: string; piece: string;
  action: string; words: string; id: string; session: string;
  /** What the client chose, when the page asks for one kind; unset for
   * free text, which is sorted. */
  chosen?: RevisionKind; };

export type RevisionAnswer =
  | { ok: true; kind: RevisionKind }
  | { ok: false; code: "ask-client"; choices: ["minor", "full"];
    message: string }
  | { ok: false; code: "change-order"; message: string }
  | { ok: false; code: "unreadable" | "refused"; message: string };

/** Sorts, counts, and only then sends the piece back. */
export async function marketingRequestRevision(
  d: { store: MarketingStore; changes: MarketingChanges;
    classifier?: Classifier }, a: RevisionAsk): Promise<RevisionAnswer> {
  const c = a.chosen ? { kind: a.chosen }
    : await classifyRequest(a.words, d.classifier);
  if (c.kind === "ask-client") return { ok: false, code: "ask-client",
    choices: ["minor", "full"], message: (c as { question: string })
      .question };
  const s = await marketingRevisionState(d.store, a.client, a.month);
  if (s === null) return { ok: false, code: "unreadable",
    message: "the month's revisions cannot be read" };
  const v = decideRevision(s, a.piece, c.kind as RevisionKind);
  if (!v.ok) return { ok: false, code: "change-order",
    message: v.message };
  const r = await d.changes.ask({ client: a.client, id: a.id,
    session: a.session,
    about: { type: "piece", action: a.action },
    wordsData: tagged(v.kind, a.words) });
  return (r as { ok: boolean }).ok ? { ok: true, kind: v.kind }
    : { ok: false, code: "refused", message: String(
      (r as { message?: string }).message ?? "refused") };
}
