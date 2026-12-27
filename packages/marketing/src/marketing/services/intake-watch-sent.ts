// The answer a person typed on a chat's row: it goes into that client's
// chat once, and only then does the row close. The chat itself says
// whether it was sent, so a run that dies anywhere finishes here and
// sends nothing twice. Closed with a reason, the row opens again at the
// client's next hand-over.
import {
  marketingSpoken, type MarketingAlarm, type MarketingIntakeChatState,
} from "@payroll/contract";
import { marketingOk, type MarketingStore } from "../ports";
import { marketingWordParts, marketingWordTurns } from "./chat-words";
import { marketingChatRowName } from "./intake-chat-watch";
import { marketingWatchLang } from "./intake-watch-lang";
import {
  marketingSupportPassedBy, marketingSupportRead,
} from "./support-words";

export const MARKETING_ANSWER_SENT = "your answer is in the chat";

type Env = { store: MarketingStore; now: () => string };
type Chat = { record: MarketingIntakeChatState; version: number };
type Out = { acted: number; failed: number };

/** True for a chat row's open answer that is the client's to read. */
const toSend = (a: MarketingAlarm) => a.kind === "talk-held"
  && a.shelf === "chat" && a.closedAt === undefined
  && a.answer?.reply?.do === "own-reply";

const ofChat = (a: MarketingAlarm, name: string) =>
  a.subject === name || a.subject.startsWith(`${name} `);

const words2 = (words: string) => marketingSupportRead(words)
  ?? { en: words.trim(), ar: words.trim() };

/** Why these words cannot be a client's answer: they say nothing. */
export function marketingAnswerUnsaid(words: string): string | undefined {
  // each language written must say something
  return words.split(/\r?\n\s*Arabic:/).every(marketingSpoken) ? undefined
    : "this answer says nothing to the client: write the words they are "
      + "to read; nothing was sent";
}

/** As typed: both languages where both were written, else the same words
 * to the client whatever their chat's language. */
function said(st: MarketingIntakeChatState, words: string, by: string) {
  const w = words2(words);
  const passed = marketingSupportPassedBy(w, marketingWatchLang(st), by);
  return { passed, text: passed[marketingWatchLang(st)] };
}

/** Whether these words already stand in the chat since they were given. */
function stands(st: MarketingIntakeChatState, text: string, at: string) {
  const parts = marketingWordParts(text);
  const since = st.turns.filter((t) => t.from === "agent"
    && (t.at ?? "") >= at).map((t) => t.text);
  return parts.every((p) => since.includes(p));
}

async function send(env: Env, c: Chat, a: MarketingAlarm) {
  const { words, by, at } = a.answer!;
  const { passed, text } = said(c.record, words, by);
  if (stands(c.record, text, at)) {
    return marketingOk({});
  }
  const road = c.record.safeRoad!;
  const { late: _late, ...rest } = road;
  const w = await env.store.replace(c.record.client, "intake-chat", {
    ...c.record, safeRoad: { ...rest, passed }, turns: [...c.record.turns,
      ...marketingWordTurns("agent" as const, text, env.now())] },
  c.version);
  return w.ok ? marketingOk({}) : w;
}

/** Every open row of the chat is done with: the client has the words. */
async function close(env: Env, client: string, name: string) {
  const l = await env.store.list(client, "alarm", (a) =>
    a.kind === "talk-held" && a.closedAt === undefined && ofChat(a, name));
  if (!l.ok) throw new Error(l.message);
  for (const { record, version } of l.records) {
    const w = await env.store.replace(client, "alarm", { ...record,
      closedAt: env.now(), closedWhy: MARKETING_ANSWER_SENT }, version);
    if (!w.ok) throw new Error(w.message);
  }
}

async function reopen(env: Env, client: string, subject: string) {
  const got = await env.store.get(client, "alarm", `talk-held/${subject}`);
  if (!got.ok) throw new Error(got.message);
  const { answer: _a, ...row } = got.record;
  const w = await env.store.replace(client, "alarm", row, got.version);
  if (!w.ok) throw new Error(w.message);
}

/** Every answered chat row of one client, sent and closed. */
export async function marketingWatchSend(env: Env, client: string,
  out: Out): Promise<void> {
  const rows = await env.store.list(client, "alarm", toSend);
  if (!rows.ok) throw new Error(rows.message);
  if (rows.records.length === 0) return;
  const chats = await env.store.list(client, "intake-chat",
    (c) => !!c.safeRoad);
  if (!chats.ok) throw new Error(chats.message);
  for (const { record: row } of rows.records) {
    const chat = chats.records.find((c) =>
      ofChat(row, marketingChatRowName(c.record)));
    if (!chat) continue;
    try {
      // never "sent": the row is opened to be answered again
      if (marketingAnswerUnsaid(row.answer!.words)) {
        await reopen(env, client, row.subject);
        continue;
      }
      const w = await send(env, chat, row);
      if (!w.ok) throw new Error(w.message);
      await close(env, client, marketingChatRowName(chat.record));
      out.acted += 1;
    } catch {
      // the row stays open and the next pass finishes it
      out.failed += 1;
    }
  }
}
