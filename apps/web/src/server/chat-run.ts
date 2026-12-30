// The acts of the intake chat page (LEDGER 4lm), over the ports and
// an agent: no cookie, no redirect, so a test can run them. The page's
// action file adds the signed-in person and the answer in the address.
<<<<<<< HEAD
import { marketingHeldAlarm, marketingHeldOver }
  from "@payroll/marketing/marketing";
import { tooLong } from "@payroll/marketing-client-api/limits";
||||||| merged common ancestors
import { tooLong } from "@payroll/marketing-client-api/limits";
=======
>>>>>>> origin/claude/w-fourth-join

import type { ServiceRecords } from "@payroll/marketing-worker-service";
import { loadServer } from "./load";
import { startServiceOrder } from "./service-hooks";
import type { MarketingShownList } from "@payroll/marketing/marketing";
import { marketingChatKey, marketingChatRef,
  type MarketingIntakeService } from "@payroll/contract";
import {
  marketingIntakeChat, type MarketingIntakeAgent,
  type MarketingIntakeChatDeps,
  type MarketingIntakeReader, type MarketingIntakeReviewer,
  type MarketingPorts,
} from "@payroll/marketing/marketing";

export type ChatPorts = Pick<MarketingPorts, "store" | "files" | "clock"
  | "site" | "publicFigures">;
/** Who said yes, and the hash of the brief their page showed. */
type Yes = { by?: string; seen?: string };
/** Each act names the client and, for a service's own chat, the
 * service (LEDGER 5di, 4rk): the website's chat when it is absent. */
type Of = { client: string; service?: string };
export type ChatAct =
  | ({ kind: "start"; order: string } & Of)
  | ({ kind: "reply"; text: string } & Of)
  | ({ kind: "upload"; text: string;
    files: { name: string; bytes: Uint8Array }[] } & Of)
<<<<<<< HEAD
  | ({ kind: "confirm"; text: string;
    shown?: MarketingShownList | undefined } & Of)
  /** `shown`: the print of the list the client's page showed. */
  | ({ kind: "approve"; shown?: MarketingShownList | undefined } & Of)
||||||| merged common ancestors
  | ({ kind: "confirm"; text: string } & Of)
  | ({ kind: "approve" } & Of)
=======
  | ({ kind: "confirm"; text: string } & Yes & Of)
  | ({ kind: "approve" } & Yes & Of)
>>>>>>> origin/claude/w-fourth-join
  | ({ kind: "resume" } & Of)
  | ({ kind: "reopen"; text: string } & Of)
  | ({ kind: "hand-over" } & Of);
export type ChatSaid = { ok: boolean; code?: string; message?: string;
  /** Which order machine the signed intake started (LEDGER 5di). */
  machine?: string; note?: string };

/** The agent of a host that has none: every turn is refused loudly. */
export const noChatAgent: MarketingIntakeAgent = async () => {
  throw new Error("the chat agent is not connected on this host");
};

/** The reviewer of a host that has none: no brief is ever enough. */
export const noChatReviewer: MarketingIntakeReviewer = async () => {
  throw new Error("the chat reviewer is not connected on this host");
};

/** Who holds a chat: the agent, the reviewer, the file reader. */
export type ChatPeople = { agent: MarketingIntakeAgent;
  reviewer: MarketingIntakeReviewer; reader?: MarketingIntakeReader;
  /** Rules a brief talk that goes up. */
  ruler?: NonNullable<MarketingIntakeChatDeps["ruler"]>;
  /** Looks at the pictures a client hands over. */
  looker?: NonNullable<MarketingIntakeChatDeps["looker"]>;
  /** Reads the client's words alone, for consent. */
  second?: MarketingIntakeChatDeps["second"];
  /** The service's records: the search order is filed here. */
  records?: ServiceRecords;
  /** The social form record's answers (the content order's chat is
   * gated by its topics only when the host gives this). */
  social?: NonNullable<MarketingIntakeChatDeps["social"]>;
  /** The order forms the chat fills and files (5dp). */
  forms?: NonNullable<MarketingIntakeChatDeps["forms"]>;
  /** Keeps a paying client out while no practice round stands. */
  release?: MarketingIntakeChatDeps["release"];
  /** Closes the order's open payment page before an answer is lost. */
  beforeChange?: MarketingIntakeChatDeps["beforeChange"];
  /** What the client typed into the order's forms (5ca). */
  form?: MarketingIntakeChatDeps["form"];
  /** Reads each reply before it goes; the app may not run without. */
  watch?: MarketingIntakeChatDeps["watch"];
  /** The client's one profile (4zq). */
  profile?: MarketingIntakeChatDeps["profile"];
  /** What the agent's browser reaches: pictures of a look, the Google
   * listing and a web search (5dq). */
  pictures?: MarketingIntakeChatDeps["pictures"];
  listing?: MarketingIntakeChatDeps["listing"];
  search?: MarketingIntakeChatDeps["search"];
  /** Told what a turn is doing, as it starts. */
  step?: MarketingIntakeChatDeps["step"];
  /** The messages this turn's words are. */
  saying?: MarketingIntakeChatDeps["saying"];
  /** The messages this turn's reply answers. */
  answers?: MarketingIntakeChatDeps["answers"] };

/** The one place that says it: an act naming no service is the
 * website's chat. */
export const chatServiceOf = (a: { service?: string | undefined }) =>
  a.service ?? "website";

async function run(chat: ReturnType<typeof marketingIntakeChat>,
  a: ChatAct) {
  const ref = marketingChatRef(a.client, a.service);
  switch (a.kind) {
    case "start": return chat.start({ client: a.client, order: a.order,
      service: chatServiceOf(a) as MarketingIntakeService });
    case "reply": return chat.reply(ref, a.text);
    case "upload": return chat.upload(ref, a.files, a.text);
<<<<<<< HEAD
    case "confirm": return chat.confirm(ref, a.text, false, a.shown);
    case "approve": return chat.approve(ref, a.shown);
||||||| merged common ancestors
    case "confirm": return chat.confirm(ref, a.text);
    case "approve": return chat.approve(ref);
=======
    case "confirm": return chat.confirm(ref, a.text, false, a);
    case "approve": return chat.approve(ref, a);
>>>>>>> origin/claude/w-fourth-join
    case "resume": return chat.resume(ref);
    case "reopen": return chat.reopen(ref, a.text);
    default: return chat.handOver(ref);
  }
}

/** Runs one act of the chat and says how it went. */
export async function chatAct(ports: ChatPorts, who: ChatPeople,
  a: ChatAct): Promise<ChatSaid> {
<<<<<<< HEAD
  if ("text" in a && tooLong(a.text, "chat")) {
    return { ok: false, code: "too-long",
      message: "shorten the words and send them again" };
  }
||||||| merged common ancestors
  if ("text" in a && tooLong(a.text)) {
    return { ok: false, code: "too-long",
      message: "shorten the words and send them again" };
  }
=======
>>>>>>> origin/claude/w-fourth-join
  const r = await run(marketingIntakeChat({ ports, ...who }), a);
  if (!r.ok) return { ok: false, code: r.code, message: r.message };
<<<<<<< HEAD
  if (a.kind !== "hand-over") return { ok: true };
  const svc = chatServiceOf(a);
  // "started" is written only when the order is on file
  if (svc === "search-optimisation"
    && !await searchStarted(ports, who, a.client)) return { ok: true };
||||||| merged common ancestors
  if (a.kind !== "hand-over") return { ok: true };
  const svc = a.service ?? "website";
=======
  if (a.kind === "confirm" || a.kind === "approve") {
    // the one yes files the brief and hands over at once
    const chat = marketingIntakeChat({ ports, ...who });
    const h = await chat.handOver(marketingChatRef(a.client, a.service));
    if (!h.ok) return { ok: false, code: h.code, message: h.message };
  } else if (a.kind !== "hand-over") return { ok: true };
  const svc = a.service ?? "website";
>>>>>>> origin/claude/w-fourth-join
  const s = await startOf(ports, a.client, svc);
  // the order is on file even where no job is opened to write it on
  const machine = s?.machine
    ?? (svc === "search-optimisation" ? "search-order" : undefined);
  return machine ? { ok: true, machine } : { ok: true };
}

/** Files the search order. Where none can be filed, the account manager
 * gets one row saying why; the next hand-over tries again. */
async function searchStarted(ports: ChatPorts, who: ChatPeople,
  client: string): Promise<boolean> {
  // the search order is filed by a file Node loads itself: it reaches
  // the worker service, which the bundler cannot follow (host-pg's SQL)
  const o = who.records ? await (await loadServer<
    typeof import("./search-start")>("search-start.ts"))
    .startSearchFromChat(ports, who.records, client) : null;
  const at = await ports.clock.now();
  if (!at.ok) throw new Error("the time could not be read");
  const subject = `start search ${client}`;
  if (!o?.started) {
    const why = NOT_STARTED[o?.why ?? "no-records"] ?? o?.why ?? "";
    if (!await marketingHeldAlarm(ports.store, client, subject,
      "the search order", `no search order is started: ${why}`,
      at.instant, "search")) {
      throw new Error("no alarm could be raised on the search order");
    }
    return false;
  }
  if (!await marketingHeldOver(ports.store, client, subject,
    "the search order is on file", at.instant)) {
    throw new Error("the row on the search order could not be closed");
  }
  return true;
}

/** What the account manager is told is missing. */
const NOT_STARTED: Record<string, string> = {
  "no-site": "the client gave no site address",
  "no-language": "the client named no language we write (English, Arabic)",
  "arabic-not-ready": "the client wants Arabic only, which is not ready",
  "no-records": "this host keeps no order records",
};

/** The signed intake starts its service's order machine (5di). */
async function startOf(ports: ChatPorts, client: string, service: string) {
  const g = await ports.store.get(client, "intake-chat",
    marketingChatKey(client, service));
  if (!g.ok) return null;
  const jobs = await ports.store.list(client, "job",
    (j) => j.order === g.record.order);
  const job = jobs.ok ? jobs.records[0]?.record.number : undefined;
  const at = await ports.clock.now();
  if (!job || !at.ok) return null;
  return startServiceOrder({ ports, client, order: g.record.order, job,
    service, at: at.instant, site: g.record.floor["site"]?.value ?? "" });
}

/** A client's chat record, or null where there is none. One that cannot
 * be read is not "none": it is thrown, so that nobody is shown an empty
 * chat or told that no chat is open, and typed words are kept. */
async function recordOf(ports: ChatPorts, client: string, service: string) {
  const r = await ports.store.get(client, "intake-chat",
    marketingChatKey(client, service));
  if (r.ok) return r.record;
  if (r.code === "not-found") return null;
  throw new Error(`the chat could not be read: ${r.message}`);
}

/** What the page shows of a client's chat: null when none is open. */
export async function chatAnswered(ports: ChatPorts, client: string,
  service: string) {
  const s = await recordOf(ports, client, service);
  return s ? s.turns.flatMap((t) => t.answers ?? []) : [];
}

export async function chatTurns(ports: ChatPorts, client: string,
  service: string) {
  return (await recordOf(ports, client, service))?.turns ?? [];
}

export async function chatView(ports: ChatPorts, client: string,
  service?: string) {
  const s = await recordOf(ports, client, chatServiceOf({ service }));
  if (!s) return null;
  return { status: s.status, ready: s.ready, order: s.order,
    service: s.service,
    scenario: s.scenario, uploads: s.uploads.map((u) => u.name),
    turns: s.turns.map((t) => ({ from: t.from, text: t.text })),
    notice: s.notice ?? null };
}
