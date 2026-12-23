// The questions only the client can answer: section 13 of the newest
// signed brief, grouped, each with the documents that wait for its
// answer (worked out by the engine from the lifecycle data) and what
// the client has said so far. Answers are kept in the intake.
import { marketingQuestionsView } from "@payroll/engine/marketing";
import type { Seat } from "../seat";
import { catalogue, no, seatFor, yes, type Result }
  from "./common";
import { heldIntake } from "./held-intake";
import { parseNotes } from "./mine-notes";

export type QuestionRow = { field: string; ask: string; why: string;
  waits: string[]; answer: string };
export type QuestionsView = { version: number;
  groups: { group: string; questions: QuestionRow[] }[];
  unanswered: number };

const SIGNED = ["signed-off", "released"];

export async function questionsOf(seat: Seat, client: string):
  Promise<Result<QuestionsView | null>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const { store } = s.value.ports;
  const [docs, intake] = await Promise.all([
    store.list(client, "document", (d) =>
      d.envelope.artifact === "client-brief"
      && SIGNED.includes(d.envelope.status)),
    heldIntake(s.value, client)]);
  if (!intake.ok) return no("internal-error", intake.message);
  const top = docs.ok ? docs.records.map((r) => r.record)
    .sort((a, b) => b.envelope.version - a.envelope.version)[0] : undefined;
  if (!top) return yes(null);
  const have = parseNotes(intake.record?.notesData ?? "")
    .answers;
  const groups = marketingQuestionsView(top.body).map((g) => ({
    group: g.group, questions: g.questions.map((q) => ({ field: q.field,
      ask: q.ask, why: q.why, answer: have[q.field] ?? "",
      waits: q.waits.map((w) => catalogue(w).name) })) }));
  const all = groups.flatMap((g) => g.questions);
  if (all.length === 0) return yes(null);
  return yes({ version: top.envelope.version, groups,
    unanswered: all.filter((q) => q.answer === "").length });
}
