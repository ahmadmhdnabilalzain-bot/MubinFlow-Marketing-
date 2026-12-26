// What the clock does for consent: a message the second seat could not
// read is read again when due, and a question about a picture left
// unanswered past the usual reminders goes to the account manager.
import { marketingAskRow, marketingAsksOf } from "./consent-asks";
import { marketingConsentLift } from "./consent-lift";
import { marketingClientChats } from "./consent-chats";
import { marketingMessageKey } from "./consent-state";
import { marketingNet } from "./consent-words";
import { marketingReadSaid, type MarketingSaidPorts }
  from "./consent-said";

export async function marketingConsentDue(p: MarketingSaidPorts,
  client: string, now: string, reminderHours: number): Promise<void> {
  const reads = await p.store.list(client, "consent-read");
  const asked = await p.store.list(client, "client-consent");
  if (!reads.ok || !asked.ok) throw new Error("consent cannot be read");
  for (const { record: r } of reads.records) {
    if (r.done || (r.due && r.due > now) || !r.words) continue;
    await marketingReadSaid(p, { client, chat: r.chat, at: r.at,
      words: r.words, question: r.question, first: r.first }, now);
  }
  // words the net stops at that were never asked about: ask now
  const seen = new Set(reads.records.map((r) => r.record.id));
  const chats = await marketingClientChats(p.store, client);
  for (const [chat, lines] of Object.entries(chats)) {
    for (const l of lines) {
      if (l.from !== "client" || !marketingNet(l.text)
        || seen.has(marketingMessageKey(chat, l.at))) continue;
      await marketingReadSaid(p, { client, chat, at: l.at,
        words: l.text }, now);
    }
  }
  const all = asked.records.map((r) => r.record);
  const late = Date.parse(now) - reminderHours * 3_600_000;
  for (const q of all) {
    const same = marketingAsksOf(all, q.kind, q.subject);
    if (q.kind === "list" || same.at(-1) !== q || q.reply
      || (q.answer !== "open" && q.answer !== "closed")
      || Date.parse(q.askedAt) > late) continue;
    await marketingAskRow(p.store, client, same, now);
  }
  await marketingConsentLift(p.store, client, now);
}
