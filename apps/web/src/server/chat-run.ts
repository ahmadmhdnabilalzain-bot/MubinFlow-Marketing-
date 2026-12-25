// The acts of the intake chat page (LEDGER 4lm), over the ports and
// an agent: no cookie, no redirect, so a test can run them. The page's
// action file adds the signed-in person and the answer in the address.
import { tooLong } from "@payroll/marketing-client-api/limits";

import type { ServiceRecords } from "@payroll/marketing-worker-service";
import { loadServer } from "./load";
import { startServiceOrder } from "./service-hooks";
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
  | ({ kind: "confirm"; text: string } & Yes & Of)
  | ({ kind: "approve" } & Yes & Of)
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
  /** The service's records: the search order is filed here. */
  records?: ServiceRecords;
  /** The social form record's answers (the content order's chat is
   * gated by its topics only when the host gives this). */
  social?: NonNullable<MarketingIntakeChatDeps["social"]>;
  /** The order forms the chat fills and files (5dp). */
  forms?: NonNullable<MarketingIntakeChatDeps["forms"]>;
  /** Keeps a paying client out while no practice round stands. */
  release?: MarketingIntakeChatDeps["release"];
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
  step?: MarketingIntakeChatDeps["step"] };

async function run(chat: ReturnType<typeof marketingIntakeChat>,
  a: ChatAct) {
  const ref = marketingChatRef(a.client, a.service);
  switch (a.kind) {
    case "start": return chat.start({ client: a.client, order: a.order,
      service: (a.service ?? "website") as MarketingIntakeService });
    case "reply": return chat.reply(ref, a.text);
    case "upload": return chat.upload(ref, a.files, a.text);
    case "confirm": return chat.confirm(ref, a.text, false, a);
    case "approve": return chat.approve(ref, a);
    case "resume": return chat.resume(ref);
    case "reopen": return chat.reopen(ref, a.text);
    default: return chat.handOver(ref);
  }
}

/** Runs one act of the chat and says how it went. */
export async function chatAct(ports: ChatPorts, who: ChatPeople,
  a: ChatAct): Promise<ChatSaid> {
  if ("text" in a && tooLong(a.text)) {
    return { ok: false, code: "too-long",
      message: "shorten the words and send them again" };
  }
  const r = await run(marketingIntakeChat({ ports, ...who }), a);
  if (!r.ok) return { ok: false, code: r.code, message: r.message };
  if (a.kind === "confirm" || a.kind === "approve") {
    // the one yes files the brief and hands over at once
    const chat = marketingIntakeChat({ ports, ...who });
    const h = await chat.handOver(marketingChatRef(a.client, a.service));
    if (!h.ok) return { ok: false, code: h.code, message: h.message };
  } else if (a.kind !== "hand-over") return { ok: true };
  const svc = a.service ?? "website";
  const s = await startOf(ports, a.client, svc);
  // the search order is filed by a file Node loads itself: it reaches
  // the worker service, which the bundler cannot follow (host-pg's SQL)
  const o = svc === "search-optimisation" && who.records
    ? await (await loadServer<typeof import("./search-start")>(
      "search-start.ts")).startSearchFromChat(ports, who.records,
      a.client) : null;
  const machine = s?.machine ?? (o?.started ? "search-order" : undefined);
  return machine ? { ok: true, machine } : { ok: true };
}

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

/** What the page shows of a client's chat: null when none is open. */
export async function chatView(ports: ChatPorts, client: string,
  service?: string) {
  const r = await ports.store.get(client, "intake-chat",
    marketingChatKey(client, service ?? "website"));
  if (!r.ok) return null;
  const s = r.record;
  return { status: s.status, ready: s.ready, order: s.order,
    service: s.service,
    scenario: s.scenario, uploads: s.uploads.map((u) => u.name),
    turns: s.turns.map((t) => ({ from: t.from, text: t.text })),
    notice: s.notice ?? null };
}
