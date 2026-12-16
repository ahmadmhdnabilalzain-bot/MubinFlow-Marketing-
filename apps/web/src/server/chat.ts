// The host's chat agent, set once, and the ports the page runs on. A
// host with no agent set refuses each turn (see `noChatAgent`).
import type { MarketingIntakeAgent } from "@payroll/marketing/marketing";
import { kit } from "./host";
import { chatAct, chatView, noChatAgent, type ChatAct } from "./chat-run";

const slot = globalThis as unknown as { __mubinChat?: MarketingIntakeAgent };

/** The host sets the agent that holds the chats. */
export function setChatAgent(a: MarketingIntakeAgent) {
  slot.__mubinChat = a;
}

export async function runChat(a: ChatAct) {
  return chatAct((await kit()).ports, slot.__mubinChat ?? noChatAgent, a);
}

export async function viewChat(client: string) {
  return chatView((await kit()).ports, client);
}
