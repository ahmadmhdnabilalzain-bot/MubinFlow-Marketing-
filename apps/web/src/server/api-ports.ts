// Wires the client API's ports to the loaders the pages already use.
import type { ClientApiPorts } from "@payroll/marketing-client-api";
import { asksOf } from "./data/mine-ask";
import { saveAnswersOf } from "./data/mine-answers";
import { figuresOf } from "./data/mine-figures";
import { accountOf, historyOf, jobsOf, notesOf } from "./data/mine-api";
import { briefOf } from "./data/mine-brief";
import { conceptsOf, moreConcepts, pickConcept } from
  "./data/mine-concepts";
import { conceptChatOf, sayConcepts } from
  "./data/mine-concept-chat";
import { moneyOf } from "./data/mine-money";
import { truthOf } from "./data/order-truth";
import { paymentsOn } from "./flags";
import { questionsOf } from "./data/mine-questions";
import { setupOf } from "./data/mine-setup";
import { runChat, viewChat } from "./chat";
import { sayNow } from "./chat-desk-post";
import { unrecorded } from "./chat-desk-host";
import { fileSupport } from "./data/support";
import { notifyApiPorts } from "./notify-api";
import { markThreadRead, threadOf, threadSay }
  from "./data/mine-thread";

import type { ApiSeat } from "@payroll/marketing-client-api";
import type { Seat } from "./seat";

/** The API's seat is the application's seat, seen through fewer
 * fields: the loaders get the seat as it came. */
const w = <A extends unknown[], R>(f: (s: Seat, ...a: A) => R) =>
  (s: ApiSeat, ...a: A): R => f(s as Seat, ...a);

const orderRows = async (s: Seat, c: string) => {
  const r = await moneyOf(s, c);
  if (!r.ok) return r;
  const truth = await truthOf(s, c, r.value.orders);
  return { ok: true as const, value: r.value.orders.map((o) => ({
    id: o.id, state: o.state, period: o.period,
    ...(o.service ? { service: o.service } : {}),
    paymentsOn: paymentsOn(), payable: truth.get(o.id)?.payable,
    ended: truth.get(o.id)?.ended })) };
};

/** The ports of the client API over this process's host. */
export const apiPorts: ClientApiPorts = {
  account: w(accountOf), setup: w(setupOf), asks: w(asksOf),
  questions: w(questionsOf),
  saveAnswers: w(async (s, c, a: Record<string, string>) => {
    const r = await saveAnswersOf(s, c, a);
    return r.ok ? { ok: true as const, value: true as const }
      : { ok: false as const, code: r.code ?? "refused",
        message: r.message ?? "not saved" };
  }),
  figures: w(figuresOf), orders: w(orderRows),
  jobs: w(jobsOf), history: w(historyOf),
  chat: async (_s, c, service) => viewChat(c, service),
  say: async (s, c, kind, text, service, shown) => {
    try {
      // words for the agent go through the desk, kept before it runs
      if (kind === "reply") {
        // the same seat the other ports take, as `w` above passes it on
        return await sayNow({ ...s as Seat, client: c },
          service ?? "website", text);
      }
      return await runChat(kind === "approve"
        ? { kind, client: c, shown, ...(service ? { service } : {}) }
        : { kind, client: c, text, shown,
          ...(service ? { service } : {}) });
    } catch {
      return { ok: false, code: "unavailable",
        message: "the agency's chat is not available just now" };
    }
  },
  // with what still waits its turn: the app has no live panel for it
  thread: w((s, c, service?: string) => threadOf(s, c, service,
    (talk) => unrecorded(c, talk))), reply: w(threadSay),
  markThreadRead: w(markThreadRead),
  notes: w(notesOf), concepts: w(conceptsOf), pickConcept: w(pickConcept),
  moreConcepts: w(moreConcepts),
  conceptChat: w(conceptChatOf), sayConcepts: w(sayConcepts),
  brief: w(briefOf),
  fileSupport: w((s, c, e: Parameters<ClientApiPorts["fileSupport"]>[2]) =>
    fileSupport(s, c, e)),
  ...notifyApiPorts(),
};
