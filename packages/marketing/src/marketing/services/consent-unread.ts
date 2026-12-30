// The client's lines that nothing has read: each holds every picture
// until it is asked about. A message is its chat and time.
import type { MarketingChatLine, MarketingChats } from "./consent-chats";
import type { MarketingSaidSoFar } from "./consent-state";

export type MarketingUnread = { chat: string; at: string; words: string };

/** A line the client typed, not a note of ours in their place. */
export const marketingTheirs = (l: MarketingChatLine) =>
  l.from === "client" && !l.text.startsWith("[the client ");

export function marketingUnreadLines(chats: MarketingChats,
  said: MarketingSaidSoFar): MarketingUnread[] {
  const read = new Set(said.map((s) => `${s.chat} ${s.at}`));
  const out = new Map<string, MarketingUnread>();
  for (const [chat, lines] of Object.entries(chats)) {
    for (const l of lines.filter(marketingTheirs)) {
      const key = `${chat} ${l.at}`;
      if (read.has(key)) continue;
      const had = out.get(key);
      out.set(key, { chat, at: l.at,
        words: had ? `${had.words}\n${l.text}` : l.text });
    }
  }
  return [...out.values()].sort((a, b) => a.at.localeCompare(b.at));
}
