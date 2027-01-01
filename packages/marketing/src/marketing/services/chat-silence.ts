// A seat that is silent, refuses our key or is held, or a call our own
// door refuses, in a chat with a client, is no try: the words stay on
// file, the desk asks again by the quiet clock, and the team has one row
// for the talk (at the third silence, at once where a person must act)
// that closes with the answer.
import { chatNoTry } from "../../../../../tools/lib/seat-silence.mjs";
import { marketingRefuse, type MarketingStore } from "../ports";
import { marketingHeldAlarm, marketingHeldOver } from "./talks-held";

export { chatNoTry as marketingNoTry };
export const MARKETING_CHAT_SILENT = "agent-silent";
export const MARKETING_CHAT_KEY = "agent-account";
const TOLD_AT = 3;

const subjectOf = (chat: string) => `chat ${chat} silent`;

/** The count after one more; the row is filed where it is due. `chat` is
 * `intake/<service>` or `<kind>/<job>`. */
export async function marketingChatSilent(store: MarketingStore,
  client: string, chat: string, had: number | undefined, fault: unknown,
  at: string, next = "The client's words are on file and are asked again "
    + "by themselves.") {
  const silences = (had ?? 0) + 1;
  const f = fault as { account?: unknown; ours?: unknown } | null;
  const key = f?.account === true, ours = Boolean(f?.ours);
  const atOnce = key || ours;
  const code = atOnce ? MARKETING_CHAT_KEY : MARKETING_CHAT_SILENT;
  const why = key ? "our key or credit was refused"
    : ours ? "our own system refused the call"
      : `the agent has not answered ${silences} times`;
  // a chat of one job names it; the first chat has no order yet
  const order = chat.startsWith("intake/") ? undefined
    : chat.slice(chat.indexOf("/") + 1);
  const filed = !atOnce && silences < TOLD_AT ? true
    : await marketingHeldAlarm(store, client, subjectOf(chat),
      "your chat with us", `chat ${client}/${chat}: ${why}. ${next}`, at,
      "run",
      "operations-manager", undefined, undefined, undefined, order);
  if (!filed) console.error(`no held row for chat ${client}/${chat}`);
  return { silences, refusal: marketingRefuse(code, why) };
}

/** The chat was answered, or is over: its row closes by itself. */
export async function marketingChatHeard(store: MarketingStore,
  client: string, chat: string, had: number | undefined, at: string) {
  if (!had) return;
  if (!await marketingHeldOver(store, client, subjectOf(chat),
    "the chat was answered", at)) {
    console.error(`the row of chat ${client}/${chat} was not closed`);
  }
}
