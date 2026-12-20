// The host's chat people, set once: the client-onboarding agent that
// holds the chat, the account-manager agent that reviews the brief, and
// the reader of uploaded files. A host that sets none refuses each turn
// loudly (see `noChatAgent`, `noChatReviewer`).
import type {
  MarketingIntakeAgent, MarketingIntakeReader, MarketingIntakeReviewer,
} from "@payroll/marketing/marketing";
import { kit } from "./host";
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
  return chatAct((await kit()).ports, { agent: p.agent ?? noChatAgent,
    reviewer: p.reviewer ?? noChatReviewer,
    ...(p.reader ? { reader: p.reader } : {}) }, a);
}

export async function viewChat(client: string, service?: string) {
  return chatView((await kit()).ports, client, service);
}
