// Every message of every chat of one client, and what of it answers one
// question of ours: all the client wrote after it, up to the next thing
// we wrote anywhere.
import type { MarketingConsent } from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";

export type MarketingChatLine =
  { from: "agent" | "client"; text: string; at: string };
export type MarketingChats = Record<string, MarketingChatLine[]>;

const CHATS = ["intake-chat", "adjust-chat", "concept-chat"] as const;

/** A line the system wrote on the client's side is not their words. */
const theirs = (l: MarketingChatLine) =>
  l.from === "client" && !l.text.startsWith("[the client ");

export async function marketingClientChats(store: MarketingStoreOps,
  client: string): Promise<MarketingChats> {
  const out: MarketingChats = {};
  for (const name of CHATS) {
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

/** What the client wrote after a question: the answer, and the rest. */
export function marketingAnswerParts(q: Pick<MarketingConsent, "after">,
  chats: MarketingChats) {
  const since = Object.entries(chats)
    .flatMap(([key, lines]) => lines.slice(q.after[key] ?? 0));
  const said0 = (l: MarketingChatLine) => l.from === "agent";
  const ours = since.filter(said0).map((l) => l.at);
  const closed = ours.sort()[0];
  const said = since.filter(theirs)
    .sort((a, b) => a.at.localeCompare(b.at));
  const inside = (l: MarketingChatLine) =>
    closed === undefined || l.at <= closed;
  // did our last message before this one ask anything?
  const asked = (l: MarketingChatLine) => /[?\u061f]/u.test(since
    .filter((x) => said0(x) && x.at < l.at).at(-1)?.text ?? "");
  return { closed: closed !== undefined,
    answer: said.filter(inside).map((l) => l.text),
    later: said.filter((l) => !inside(l))
      .map((l) => ({ text: l.text, unasked: !asked(l) })) };
}
