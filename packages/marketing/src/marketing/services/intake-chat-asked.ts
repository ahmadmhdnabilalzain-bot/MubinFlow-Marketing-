// Our question is filed as it goes out: the subject is worked out here
// from the record itself (the page's address, the print of the file's
// bytes, the list's print), and the words are the ones sent.
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingConsentAsk, marketingPrint } from "./consent-record";
import { marketingChatAddress } from "./intake-chat-fields";
import type { MarketingIntakeAgentTurn } from "./intake-chat-apply";
import type { MarketingIntakeChatDeps } from "./intake-chat-types";

async function subjectOf(d: MarketingIntakeChatDeps,
  st: MarketingIntakeChatState,
  a: NonNullable<MarketingIntakeAgentTurn["asks"]>) {
  if (a.kind === "page") return marketingChatAddress(a.of) ?? undefined;
  if (a.kind === "list") return st.deliverables?.sha256;
  const up = st.uploads.find((u) => u.name === a.of);
  if (!up) return undefined;
  const file = await d.ports.files.read(st.client, up.ref);
  return file.ok ? marketingPrint(file.bytes) : undefined;
}

/** A question that cannot be filed gets no yes: nothing is lost. */
export async function marketingAsked(d: MarketingIntakeChatDeps,
  st: MarketingIntakeChatState, asks: MarketingIntakeAgentTurn["asks"],
  words: string, at: string): Promise<void> {
  if (!asks) return;
  const subject = await subjectOf(d, st, asks);
  if (subject === undefined) return;
  await marketingConsentAsk(d.ports.store, { client: st.client,
    kind: asks.kind, subject, words, at,
    chat: `intake-chat/${st.service}` });
}
