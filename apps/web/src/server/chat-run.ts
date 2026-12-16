// The acts of the intake chat page (LEDGER 4lm), over the ports and
// an agent: no cookie, no redirect, so a test can run them. The page's
// action file adds the signed-in person and the answer in the address.
import {
  marketingIntakeChat, type MarketingIntakeAgent, type MarketingPorts,
} from "@payroll/marketing/marketing";

export type ChatPorts = Pick<MarketingPorts, "store" | "files" | "clock"
  | "site" | "publicFigures">;
export type ChatAct =
  | { kind: "start"; client: string; order: string }
  | { kind: "reply"; client: string; text: string }
  | { kind: "confirm"; client: string }
  | { kind: "hand-over"; client: string };
export type ChatSaid = { ok: boolean; code?: string; message?: string };

/** The agent of a host that has none: every turn is refused loudly. */
export const noChatAgent: MarketingIntakeAgent = async () => {
  throw new Error("the chat agent is not connected on this host");
};

/** Runs one act of the chat and says how it went. */
export async function chatAct(ports: ChatPorts,
  agent: MarketingIntakeAgent, a: ChatAct): Promise<ChatSaid> {
  const chat = marketingIntakeChat({ ports, agent });
  const r = a.kind === "start"
    ? await chat.start({ client: a.client, order: a.order,
      service: "website" })
    : a.kind === "reply" ? await chat.reply(a.client, a.text)
      : a.kind === "confirm" ? await chat.confirm(a.client)
        : await chat.handOver(a.client);
  return r.ok ? { ok: true }
    : { ok: false, code: r.code, message: r.message };
}

/** What the page shows of a client's chat: null when none is open. */
export async function chatView(ports: ChatPorts, client: string) {
  const r = await ports.store.get(client, "intake-chat", client);
  if (!r.ok) return null;
  const s = r.record;
  return { status: s.status, ready: s.ready, order: s.order,
    turns: s.turns.map((t) => ({ from: t.from, text: t.text })),
    notice: s.notice ?? null };
}
