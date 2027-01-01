// The adjustment chat on the host (LEDGER 4lo, 4ea, 4qy): after
// delivery the client talks to the account manager; a revision opens a
// round, and a request outside the order is answered with the plain
// line that it can be added as a new order. No price is set, quoted or
// paid here. Loaded by file address.
import { turnAnswers, turnSaying } from "../../../../tools/lib/turn-stop.mjs";
import { secondSeat } from "./second-seat";
import {
  marketingAdjustChat, marketingSceneChat, marketingSceneStateStore,
  type MarketingAdjustAgent, type SceneAgent,
} from "@payroll/marketing/marketing";
import { inAppChat } from "@payroll/marketing-host-prod/order-words";
import {
  marketingOrderSchema, marketingOrderTuneRead,
} from "../../../../packages/site-editor/src/order-export";
import { loadServer } from "./load";
import type { HostKit } from "./kit";
import { sceneStandIn } from "./scene-standin";
import { guardChange } from "./change-guard";
import { withinChatScope } from "./scope-guard";
import type { Seat } from "./seat";
import { asJobCall } from "./job-call";
import { chatOn } from "./chat-on";

const byClient = (s: Seat) => ({ kind: "client" as const,
  id: s.signer.userId });
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const slot = globalThis as unknown as { __mubinAdjust?: MarketingAdjustAgent };

/** The host sets who holds the adjustment chat. */
export const setAdjustAgent = (a: MarketingAdjustAgent) => {
  slot.__mubinAdjust = a;
};

const noAgent: MarketingAdjustAgent = async () => {
  throw new Error("no adjustment agent is set on this host");
};

async function agentOf(): Promise<MarketingAdjustAgent> {
  if (slot.__mubinAdjust) return slot.__mubinAdjust;
    if (!chatOn()) return noAgent;
  const m = await loadServer<typeof import("./chat-people")>(
    "chat-people.ts");
  return (slot.__mubinAdjust = m.runnerAdjustAgentOf());
}

/** The client says something in the adjustment chat. A request outside
 * the order is recorded and answered with the plain line (LEDGER 4qy):
 * nothing is priced, quoted or paid. */
export const adjustSay = (k: HostKit, seat: Seat, client: string,
  job: string, f: FormData, heard = false) =>
  withinChatScope(client, job, text(f, "words"),
    (words) => adjust(k, seat, client, job, words, heard));

async function adjust(k: HostKit, seat: Seat, client: string,
  job: string, words: string, heard: boolean) {
  const g = await guardChange(k, seat, client, job, words);
  if (g) return g;
  const chat = marketingAdjustChat({ ports: k.ports,
    agent: await agentOf(), heard, answers: turnAnswers, saying: turnSaying,
    second: await secondSeat() });
  // the call names its job, step and role: the door (4sk) needs them
  return inAppChat(k.ports, client, { job }, () => asJobCall(client, job,
    { step: "adjust-chat", role: "account-manager" },
    () => chat.reply(client, job, words, byClient(seat))));
}

const sceneSlot = globalThis as unknown as { __mubinScene?: SceneAgent };

/** The host sets who holds the scene chat. */
export const setSceneAgent = (a: SceneAgent) => {
  sceneSlot.__mubinScene = a;
};

async function sceneAgentOf(): Promise<SceneAgent | null> {
  if (sceneSlot.__mubinScene) return sceneSlot.__mubinScene;
  const stand = sceneStandIn();
  if (stand) return (sceneSlot.__mubinScene = stand);
    if (!chatOn()) return null;
  const m = await loadServer<typeof import("./chat-people")>(
    "chat-people.ts");
  return (sceneSlot.__mubinScene = m.runnerSceneAgentOf());
}

/** Whether a seat can answer in the scene chat now: the host's own or
 * the signed-in model. The job page shows the form only then. */
export const sceneReady = async () => (await sceneAgentOf()) !== null;

/** The client moves the delivered scene by words (LEDGER 4rl, 4lc). It
 * is a change to the order, so it takes the same first look as every
 * change (a fact is put right free, another service is pointed to its
 * chat) and a confirmed request is one of the order's two rounds,
 * recorded in the order's own change path. The levers are the order's
 * tuner schema (colour, speed, density); nothing is priced here. */
export const sceneSay = (k: HostKit, seat: Seat, client: string,
  job: string, f: FormData, heard = false) =>
  withinChatScope(client, job, text(f, "words"),
    (words) => scene(k, seat, client, job, words, heard));

async function scene(k: HostKit, seat: Seat, client: string,
  job: string, words: string, heard: boolean) {
  const g = await guardChange(k, seat, client, job, words);
  if (g) return g;
  const folder = process.env["MARKETING_TUNE_FOLDER"];
  const order = folder
    ? await marketingOrderTuneRead(folder, client, job) : null;
  const agent = await sceneAgentOf();
  if (!order || !agent) return { ok: false, code: "no-scene",
    message: "this order has no scene to move in a chat" };
  const chat = marketingSceneChat({ ports: k.ports, agent,
    schema: marketingOrderSchema(order),
    state: marketingSceneStateStore(k.ports.store), heard,
    answers: turnAnswers, saying: turnSaying,
    second: await secondSeat() });
  return inAppChat(k.ports, client, { job }, () => asJobCall(client, job,
    { step: "scene-chat", role: "account-manager" },
    () => chat.reply(client, job, words, byClient(seat))));
}
