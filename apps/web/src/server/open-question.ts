// The team's open question a client can answer on the message thread
<<<<<<< HEAD
// once the intake is signed: a logo brief waiting for the client's yes,
// a logo order's missing fact, what our work needs from them (in the
// account manager's words, never an agent's), then
// the signed brief's unanswered questions. A brief answer is kept with
// the business facts and its date; more work is a new order, not an
// answer, and a thing we do not make is said so. An agent's answer goes
// back to the agent.
||||||| merged common ancestors
// once the intake is signed: a logo brief waiting for the client's yes,
// a logo order's missing fact, then the signed brief's unanswered
// questions. The answer is kept with the business facts and its date;
// more work is a new order, not an answer, and a thing we do not make
// is said so.
=======
// once the intake is signed: a logo order's missing fact, then the
// signed brief's unanswered questions. The answer is kept with the
// business facts and its date; more work is a new order, not an answer,
// and a thing we do not make is said so.
>>>>>>> origin/claude/w-fourth-join
import { tooLong } from "@payroll/marketing-client-api/limits";
import { marketingAskAnswer, marketingAsks, marketingCardRefusal }
  from "@payroll/marketing/marketing";
import { asksNewWork, asksUnsold } from "../lib/new-work";
import { withinScope } from "./scope-guard";
import { saveAnswersOf } from "./data/mine-answers";
import { questionsOf } from "./data/mine-questions";
import { seatFor } from "./data/common";
<<<<<<< HEAD
import { kit } from "./host";
import { logoDo, orderAskingFact, orderAwaitingBrief }
  from "./logo-view";
||||||| merged common ancestors
import { logoDo, orderAskingFact, orderAwaitingBrief }
  from "./logo-view";
=======
import { logoDo, orderAskingFact } from "./logo-view";
>>>>>>> origin/claude/w-fourth-join
import { profileStoreForSeat } from "./profile-view";
import { remember } from "../../../../tools/lib/client-dossier.mjs";
import type { Seat } from "./seat";

export type OpenQuestion = { job: string;
  /** The words of the question; a logo fact is asked in the thread. */
<<<<<<< HEAD
  ask: string | null;
  /** `ask` is the logo brief itself, and the answer is their yes. */
  brief?: true;
  /** The account manager's words for a question of our own work, and
   * their Arabic: the answer goes back to the work that waits. */
  asked?: true; askAr?: string };
||||||| merged common ancestors
  ask: string | null;
  /** `ask` is the logo brief itself, and the answer is their yes. */
  brief?: true };
=======
  ask: string | null };
>>>>>>> origin/claude/w-fourth-join

export async function openQuestionFor(seat: Seat, client: string):
Promise<OpenQuestion | null> {
  const s = await seatFor(seat, client, ["client-owner"]);
  if (!s.ok) return null;
  const order = await orderAskingFact(seat, client);
  if (order) return { job: order, ask: null };
  const mine = (await marketingAsks((await kit()).ports.store, client))
    .find((a) => a.say !== undefined);
  if (mine) {
    return { job: mine.id, ask: mine.say!.en, askAr: mine.say!.ar,
      asked: true };
  }
  const qs = await questionsOf(seat, client);
  const next = qs.ok ? qs.value?.groups.flatMap((g) => g.questions)
    .find((q) => q.answer === "") : undefined;
  return next ? { job: next.field, ask: next.ask } : null;
}

/** What a task's todo has room for, beside the question. */
const ASKED_MAX = 1200;
/** What one profile line holds (the dossier contract's `say`). */

/** "ok", or the code of the refusal. */
export async function answerQuestion(seat: Seat, client: string,
  job: string, text: string): Promise<string> {
  const q = await openQuestionFor(seat, client);
  if (!q || q.job !== job) return "not-open";
  if (!text.trim()) return "say-what";
<<<<<<< HEAD
  if (tooLong(text, "chat")) return "too-long";
  // their confirmation is kept on the order, word for word with its date
  if (q.brief) {
    return logoDo(seat, client, job, { kind: "confirm-brief", text });
  }
||||||| merged common ancestors
  if (tooLong(text)) return "too-long";
  // their confirmation is kept on the order, word for word with its date
  if (q.brief) {
    return logoDo(seat, client, job, { kind: "confirm-brief", text });
  }
=======
  if (tooLong(text)) return "too-long";
>>>>>>> origin/claude/w-fourth-join
  if (marketingCardRefusal(text)) return "card";
  if (q.asked) return answerAgent(client, job, text);
  // outside the five services: said so, and nothing of it is kept
  let code = "not-offered";
  const r = await withinScope(job, text, async (words) => {
    code = await keepAnswer(seat, client, q, job, words);
    return { ok: code === "ok" };
  });
  // the rest was kept, and the sentence is still owed
  return "note" in r ? "not-offered" : code;
}

async function answerAgent(client: string, id: string,
  text: string): Promise<string> {
  if (text.length > ASKED_MAX) return "too-long";
  return await marketingAskAnswer((await kit()).ports.store, client, id,
    text) ? "ok" : "not-open";
}

async function keepAnswer(seat: Seat, client: string, q: OpenQuestion,
  job: string, text: string): Promise<string> {
  if (asksUnsold(text)) return "not-offered";
  if (asksNewWork(text)) return "new-order";
  // the profile keeps the words whole or not at all (4za)
  const say = `${q.ask ?? "Asked for this order"}: ${text}`;
  if (tooLong(say)) return "too-long";
  const kept = q.ask === null
    ? await logoDo(seat, client, job, { kind: "facts", text })
    : await saveAnswersOf(seat, client, { [job]: text })
      .then((r) => (r.ok ? "ok" : r.code ?? "refused"));
  if (kept !== "ok") return kept;
  await remember(await profileStoreForSeat(), client, [{
    area: "answer", key: job.slice(0, 60),
    say,
    source: { kind: "chat", ref: "your message thread" } }]);
  return "ok";
}
