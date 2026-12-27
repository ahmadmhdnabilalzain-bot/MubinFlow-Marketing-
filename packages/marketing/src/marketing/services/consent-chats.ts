// Every message of every chat of one client.
import type { MarketingStoreOps } from "../ports";

export type MarketingChatLine =
  { from: "agent" | "client"; text: string; at: string };
export type MarketingChats = Record<string, MarketingChatLine[]>;

export const MARKETING_CLIENT_CHATS = ["intake-chat", "adjust-chat",
  "concept-chat", "scene-chat"] as const;

export async function marketingClientChats(store: MarketingStoreOps,
  client: string): Promise<MarketingChats> {
  const out: MarketingChats = {};
  for (const name of MARKETING_CLIENT_CHATS) {
    const l = await store.list(client, name);
    if (!l.ok) throw new Error(`${name}: ${l.message}`);
    l.records.forEach((r, n) => {
      const id = "jobNumber" in r.record ? r.record.jobNumber
        : "service" in r.record ? r.record.service : String(n);
      out[`${name}/${id}`] = [...r.record.turns];
    });
  }
  return out;
}

