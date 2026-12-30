// The concept chat on the host (LEDGER 4rq): the client who hesitates
// over the concepts, or asks for more, talks to the account manager,
// who asks what is missing and files one adjustment of one concept
// after the client's yes. There is no third set. Loaded by file address.
import { turnAnswers, turnSaying } from "../../../../tools/lib/turn-stop.mjs";
import { secondSeat } from "./second-seat";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  marketingConceptChat, type MarketingConceptAgent,
  type MarketingConceptShown,
} from "@payroll/marketing/marketing";
import { withUsage } from "./usage-context";
import { loadServer } from "./load";
import type { HostKit } from "./kit";
import type { Seat } from "./seat";
import { chatOn } from "./chat-on";

const slot = globalThis as unknown as { __mubinConcept?:
  MarketingConceptAgent };

/** The host sets who holds the concept chat. */
export const setConceptAgent = (a: MarketingConceptAgent) => {
  slot.__mubinConcept = a;
};

const noAgent: MarketingConceptAgent = async () => {
  throw new Error("no concept agent is set on this host");
};

async function agentOf(): Promise<MarketingConceptAgent> {
  if (slot.__mubinConcept) return slot.__mubinConcept;
    if (!chatOn()) return noAgent;
  const m = await loadServer<typeof import("./chat-people")>(
    "chat-people.ts");
  return (slot.__mubinConcept = m.runnerConceptAgentOf());
}

/** Whether anyone holds the concept chat on this host. */
export const conceptReady = () => slot.__mubinConcept !== undefined
  || chatOn();

type Body = { landingConcepts?: { id: string; headline: string;
  centralIdea: string; status: string }[];
  earlierSets?: { id: string; headline: string; centralIdea: string }[][] };

/** The concepts the client has seen, and how many sets were made. */
function shownIn(body: Body):
{ concepts: MarketingConceptShown[]; setsMade: number } {
  const now = (body.landingConcepts ?? []).filter((c) =>
    c.status === "approved").map((c) => ({ id: c.id, headline: c.headline,
    idea: c.centralIdea,
    set: ((body.earlierSets?.length ?? 0) + 1) as 1 | 2 }));
  const before = (body.earlierSets ?? []).flat().map((c) => ({ id: c.id,
    headline: c.headline, idea: c.centralIdea, set: 1 as const }));
  return { concepts: [...before, ...now],
    setsMade: (body.earlierSets?.length ?? 0) + 1 };
}

/** The order's file gives the call its sector bar (LEDGER 5af): with
 * no orders folder or file the call is refused at the door. */
async function withOrder<T>(client: string, fn: () => Promise<T>) {
  const at = (name: string) => path.join(process.cwd(), "..", "..",
    "tools", "lib", name);
  const door = await import(/* webpackIgnore: true */
    /* turbopackIgnore: true */ pathToFileURL(at(
      "sector-bar-door.mjs")).href) as
    typeof import("../../../../tools/lib/sector-bar-door.mjs");
  const dir = process.env["MARKETING_ORDERS_DIR"];
  return dir ? door.withOrderFile(path.resolve(dir, client, "order.json"),
    fn) as Promise<T> : fn();
}

/** The client says something in the concept chat. */
export async function conceptSay(k: HostKit, seat: Seat, client: string,
  job: string, words: string, body: Body, lockedTo?: string,
  heard = false) {
  const chat = marketingConceptChat({ ports: k.ports,
    agent: await agentOf(), heard, answers: turnAnswers, saying: turnSaying,
    second: await secondSeat() });
  // the call names its job, step and role: the door (4sk) needs them
  return withOrder(client, () => withUsage({ job, step: "concept-chat",
    role: "account-manager", service: "website" },
    () => chat.reply(client, job, words, { kind: "client",
      id: seat.signer.userId }, { ...shownIn(body),
      ...(lockedTo ? { lockedTo } : {}) })));
}
