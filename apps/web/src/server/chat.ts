// The host's chat people, set once: the client-onboarding agent that
// holds the chat, the account-manager agent that reviews the brief, and
// the reader of uploaded files. A host that sets none refuses each turn
// loudly (see `noChatAgent`, `noChatReviewer`).
import type {
  MarketingIntakeAgent, MarketingIntakeReader, MarketingIntakeReviewer,
} from "@payroll/marketing/marketing";
import path from "node:path";
import { fileRecords } from "@payroll/marketing-worker-service";
import { config, kit } from "./host";
import { startSearchFromChat } from "./search-start";
import { loadServer } from "./load";
import {
  chatAct, chatView, noChatAgent, noChatReviewer, type ChatAct,
  type ChatPeople,
} from "./chat-run";

const slot = globalThis as unknown as { __mubinChat?: Partial<ChatPeople> };

/** The host sets who holds the chats. */
export function setChatPeople(p: { agent: MarketingIntakeAgent;
  reviewer: MarketingIntakeReviewer; reader?: MarketingIntakeReader }) {
  slot.__mubinChat = p;
}

/** With MARKETING_CHAT_MODEL set and no people set, the runner's. */
async function people(): Promise<Partial<ChatPeople>> {
  if (slot.__mubinChat) return slot.__mubinChat;
  const model = process.env.MARKETING_CHAT_MODEL;
  if (!model) return {};
  const m = await loadServer<typeof import("./chat-people")>(
    "chat-people.ts");
  const { agent, reviewer, reader } = m.runnerChatPeople(model);
  return (slot.__mubinChat = { agent, reviewer, reader });
}

export async function runChat(a: ChatAct) {
  const p = await people();
  const ports = (await kit()).ports;
  const said = await chatAct(ports, { agent: p.agent ?? noChatAgent,
    reviewer: p.reviewer ?? noChatReviewer,
    ...(p.reader ? { reader: p.reader } : {}) }, a);
  // a signed search chat becomes a search order (LEDGER 4rw): the
  // clock takes it from there; the file host keeps it beside the rest.
  const c = config().host;
  if (said.ok && a.kind === "hand-over" && c.kind === "file") {
    await startSearchFromChat(ports,
      fileRecords(path.join(c.folder, "service")), a.client);
  }
  return said;
}

export async function viewChat(client: string) {
  return chatView((await kit()).ports, client);
}
