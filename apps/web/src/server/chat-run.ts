// The acts of the intake chat page (LEDGER 4lm), over the ports and
// an agent: no cookie, no redirect, so a test can run them. The page's
// action file adds the signed-in person and the answer in the address.
import type { MarketingIntakeService } from "@payroll/contract";
import {
  marketingIntakeChat, type MarketingIntakeAgent,
  type MarketingIntakeReader, type MarketingIntakeReviewer,
  type MarketingPorts,
} from "@payroll/marketing/marketing";

export type ChatPorts = Pick<MarketingPorts, "store" | "files" | "clock"
  | "site" | "publicFigures">;
export type ChatAct =
  | { kind: "start"; client: string; order: string; service?: string }
  | { kind: "reply"; client: string; text: string }
  | { kind: "upload"; client: string; text: string;
    files: { name: string; bytes: Uint8Array }[] }
  | { kind: "confirm"; client: string; text: string }
  | { kind: "approve"; client: string }
  | { kind: "reopen"; client: string; text: string }
  | { kind: "hand-over"; client: string };
export type ChatSaid = { ok: boolean; code?: string; message?: string };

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
  reviewer: MarketingIntakeReviewer; reader?: MarketingIntakeReader };

async function run(chat: ReturnType<typeof marketingIntakeChat>,
  a: ChatAct) {
  switch (a.kind) {
    case "start": return chat.start({ client: a.client, order: a.order,
      service: (a.service ?? "website") as MarketingIntakeService });
    case "reply": return chat.reply(a.client, a.text);
    case "upload": return chat.upload(a.client, a.files, a.text);
    case "confirm": return chat.confirm(a.client, a.text);
    case "approve": return chat.approve(a.client);
    case "reopen": return chat.reopen(a.client, a.text);
    default: return chat.handOver(a.client);
  }
}

/** Runs one act of the chat and says how it went. */
export async function chatAct(ports: ChatPorts, who: ChatPeople,
  a: ChatAct): Promise<ChatSaid> {
  const r = await run(marketingIntakeChat({ ports, ...who }), a);
  return r.ok ? { ok: true }
    : { ok: false, code: r.code, message: r.message };
}

/** What the page shows of a client's chat: null when none is open. */
export async function chatView(ports: ChatPorts, client: string) {
  const r = await ports.store.get(client, "intake-chat", client);
  if (!r.ok) return null;
  const s = r.record;
  return { status: s.status, ready: s.ready, order: s.order,
    service: s.service,
    scenario: s.scenario, uploads: s.uploads.map((u) => u.name),
    turns: s.turns.map((t) => ({ from: t.from, text: t.text })),
    notice: s.notice ?? null };
}
