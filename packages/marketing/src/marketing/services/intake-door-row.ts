// The knowledge door or the usage gateway refusing an intake call is our
// own fault: the team gets one row for the chat (the brief's late-work
// rule). A model that merely fails is not one.
import type { MarketingStore } from "../ports";
import { marketingChatRowName } from "./intake-chat-watch";
import { marketingShown } from "./standing-row";
import { marketingHeldAlarm } from "./talks-held";

const REFUSED =
  /\b(usage|sector bar|generation loop|talk|rule)\b[^:]{0,20}refused/;

export async function marketingDoorRow(store: MarketingStore,
  st: { client: string; order: string; service: string }, why: string,
  at: string): Promise<void> {
  if (!REFUSED.test(why)) return;
  const name = marketingChatRowName(st);
  await marketingHeldAlarm(store, st.client, `door ${name}`,
    "your chat with us", marketingShown(`${name}: we refused our own `
      + `call, so the reply is late. ${why}`, 400), at, "chat",
    undefined, undefined, undefined, undefined, st.order);
}
