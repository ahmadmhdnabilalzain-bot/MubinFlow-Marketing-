// The host's chat people, set once: the client-onboarding agent that
// holds the chat, the account-manager agent that reviews the brief, and
// the reader of uploaded files. A host that sets none refuses each turn
// loudly (see `noChatAgent`, `noChatReviewer`).
import type {
  MarketingIntakeAgent, MarketingIntakeReader, MarketingIntakeReviewer,
} from "@payroll/marketing/marketing";
import { closeOpenPage } from "./pay-page";
import { guardedKit } from "./chat-desk-guard";
import { kit } from "./host";
import { chatStandIn } from "./chat-standin";
import { chatSocialPort, SOCIAL_SERVICE }
  from "./data/social-form-write";
import { loadServer } from "./load";
import { marketingIntakeJob, marketingKeyedId }
  from "@payroll/marketing/marketing";
import {
  chatAct, chatAnswered, chatTurns, chatView, noChatAgent, noChatReviewer,
  type ChatAct,
  type ChatPeople, chatServiceOf,
} from "./chat-run";
import { MARKETING_SIGNUP_SERVICES } from "@payroll/contract";
import { withUsage } from "./usage-context";
import { intakeJob } from "../../../../tools/lib/chat-intake-job.mjs";
import { turnAnswers, turnSaying } from "../../../../tools/lib/turn-stop.mjs";
import { chatOn } from "./chat-on";

const slot = globalThis as unknown as { __mubinChat?: Partial<ChatPeople>;
  __mubinRecords?: import("@payroll/marketing-worker-service")
    .ServiceRecords };

/** The host sets who holds the chats. */
export function setChatPeople(p: { agent: MarketingIntakeAgent;
  reviewer: MarketingIntakeReviewer; reader?: MarketingIntakeReader;
  watch?: ChatPeople["watch"]; ruler?: NonNullable<ChatPeople["ruler"]> }) {
  slot.__mubinChat = p;
}

/** With MARKETING_CHAT on and no people set, the runner's. */
async function people(): Promise<Partial<ChatPeople>> {
  if (slot.__mubinChat) return slot.__mubinChat;
  const standIn = chatStandIn();
  if (standIn) return (slot.__mubinChat = standIn);
    if (!chatOn()) return {};
  const m = await loadServer<typeof import("./chat-people")>(
    "chat-people.ts");
  const { agent, reviewer, reader, looker, watch, second } =
    m.runnerChatPeople();
  return (slot.__mubinChat = { agent, reviewer, reader, looker, second,
    watch: { read: watch.read, notify: tellSafeRoad } });
}

/** Our team is told that a conversation left the normal road. */
async function tellSafeRoad(n: { client: string; order: string;
  turn: number }) {
  const k = await kit();
  const r = await k.ports.notify.put(n.client, { to: { kind: "operator" },
    kind: "to-read", refersTo: ["team-queue", "intake-safe-road"],
    idempotencyKey: marketingKeyedId("intake-safe-road", n.client,
      `${n.order}/${n.turn}`) });
  if (!r.ok) throw new Error(`safe-road notice not sent: ${r.message}`);
}

/** The service's records: the host's database on the production host,
 * else files when a folder is named. */
export async function records() {
  const held = (await kit()).records;
  if (held) return held;
  const w = await loadServer<typeof import("./search-start")>(
    "search-start.ts");
  return (slot.__mubinRecords ??= w.serviceRecords(
    process.env.MARKETING_SERVICE_FOLDER));
}

/** The client's one profile for this host (4zq). */
async function profileFor(k: Awaited<ReturnType<typeof kit>>,
  p: Partial<ChatPeople>) {
  const m = await loadServer<typeof import("./profile-node")>(
    "profile-node.ts");
  const chat = p.reader && !chatStandIn()
    ? await loadServer<typeof import("./chat-people")>("chat-people.ts")
    : undefined;
  const h = { ports: k.ports, reader: p.reader,
    records: await m.profileRecords(k.prod, records),
    ask: chat?.runnerSheetAsk };
  return { port: m.profilePort(h),
    sheets: (client: string) => m.sheetOldUploads(h, client) };
}

const ADS_FORM = "../../../../packages/host-prod/src/ads-form.ts";

/** The budget the client typed into the ads form, so the chat may read
 * it back as theirs (5ca). */
async function adsStated(prod: Awaited<ReturnType<typeof kit>>["prod"]):
  Promise<ChatPeople["form"]> {
  if (!prod) return undefined;
  const m = await loadServer<{ adsFormStore(db: unknown,
    now: () => string): { read(order: string): Promise<{ client: string;
    adBudget: { monthlyAed: number } } | undefined> } }>(ADS_FORM);
  const forms = m.adsFormStore(prod.db, prod.time.iso);
  return async (client, order) => {
    const r = await forms.read(order);
    return r?.client === client
      ? [`AED ${r.adBudget.monthlyAed} a month`] : [];
  };
}

/** Every real host of a chat gates a paying client; the browser walks'
 * stand-in (development only) has no real client to gate. */
async function releaseGate() {
  if (chatStandIn()) return undefined;
  const m = await loadServer<typeof import("./intake-release")>(
    "intake-release.ts");
  return m.hostRelease();
}

/** The chat's calls name their job, step and role, and the service it
 * is about: every one the client may ask for until one is known (4sk,
 * 4su). */
export function underChat<T>(a: { client: string;
  service?: string | undefined }, turn: () => Promise<T>) {
  const services = a.service ? [a.service] : [...MARKETING_SIGNUP_SERVICES];
  return withUsage({ job: intakeJob(a.client), step: "intake-chat",
    role: "client-onboarding", services, preBrief: true }, turn);
}

export async function runChat(a: ChatAct,
  step?: ChatPeople["step"], wanted?: () => boolean) {
  const p = await people();
  // the app lacks no check the practice harness has (5ca)
  if (p.agent && !p.watch && !chatStandIn()) {
    throw new Error("the intake chat has no watch: no interview runs");
  }
  return underChat(a, async () => {
      const held = await kit();
      // a stopped turn may run on, but writes nothing
      const k = wanted ? guardedKit(held, wanted) : held;
      const social = (a as { service?: string }).service
        === SOCIAL_SERVICE ? await chatSocialPort(k.prod) : undefined;
      const forms = k.prod ? (await loadServer<typeof import(
        "../../../../packages/host-prod/src/chat-forms")>(
        "../../../../packages/host-prod/src/chat-forms.ts"))
        .chatFormsPort(k.prod) : undefined;
      const profile = await profileFor(k, p);
      if (a.kind === "start") await profile.sheets(a.client);
      const release = await releaseGate();
      const form = (a as { service?: string }).service === "paid-social"
        ? await adsStated(k.prod) : undefined;
      // the browser's pictures, listing and search (5dq)
      const web = await (await loadServer<typeof import("./chat-web")>(
        "chat-web.ts")).chatWeb(k, a.client);
      return chatAct(k.ports, { ...web, profile: profile.port, agent: p.agent
        ?? noChatAgent, reviewer: p.reviewer ?? noChatReviewer,
      ...(p.reader ? { reader: p.reader } : {}),
      ...(p.looker ? { looker: p.looker } : {}),
      ...(p.second ? { second: p.second } : {}),
      ...(p.watch ? { watch: p.watch } : {}),
      ...(p.ruler ? { ruler: p.ruler } : {}),
      ...(social ? { social } : {}),
      ...(forms ? { forms } : {}),
      ...(release ? { release } : {}),
      ...(form ? { form } : {}),
      records: await records(), ...(step ? { step } : {}),
      answers: turnAnswers,
        saying: turnSaying,
      beforeChange: async () => (await closeOpenPage(a.client,
        chatServiceOf(a)))?.message }, a);
    });
}

/** Whether an agent holds the intake chat on this host at all. */
export const chatReady = async () => (await people()).agent !== undefined;

/** The client messages the record holds a reply to. */
export async function answeredIn(client: string, service: string) {
  return chatAnswered((await kit()).ports, client, service);
}

/** The record's own turns, with the ids of the messages they hold. */
export async function recordTurns(client: string, service: string) {
  return chatTurns((await kit()).ports, client, service);
}

export async function viewChat(client: string, service?: string) {
  return chatView((await kit()).ports, client, service);
}
