// What the chat gives its browser, and the check on what a reply says
// was seen (LEDGER 5dq). The addresses the client gave come from their
// own turns and their sign-up only, never from what the model recorded.
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingBrowser, type MarketingBrowser }
  from "./intake-chat-browse";
import {
  marketingAddressesIn, marketingUnseen,
} from "./intake-chat-guard";
import type { MarketingIntakeChatDeps } from "./intake-chat-types";

type State = MarketingIntakeChatState;

const givenBy = (st: State): string[] => [
  ...st.turns.filter((t) => t.from === "client").map((t) => t.text),
  ...Object.entries(st.prefilled ?? {}).filter(([, from]) =>
    from === "sign-up").map(([k]) => JSON.stringify(st.floor[k] ?? "")),
];

export function marketingChatBrowser(d: MarketingIntakeChatDeps,
  st: State): MarketingBrowser {
  const given = givenBy(st);
  const first = given.flatMap(marketingAddressesIn)[0];
  const own = st.study?.address ?? first;
  return marketingBrowser({ ports: d.ports, client: st.client,
    order: st.order, given, ...(own ? { own } : {}),
    ...(d.pictures ? { pictures: d.pictures } : {}),
    ...(d.listing ? { listing: d.listing } : {}),
    ...(d.search ? { search: d.search } : {}),
    told: () => d.step?.("reading-site") });
}

/** Why the reply goes back, or null: it says a page was seen that the
 * record does not hold a reading of. */
export async function marketingClaimFault(d: MarketingIntakeChatDeps,
  st: State, say: unknown): Promise<string | null> {
  const unseen = await marketingUnseen({ ports: d.ports,
    client: st.client, order: st.order },
  typeof say === "string" ? say : JSON.stringify(say));
  return unseen.length === 0 ? null : "you said you saw "
    + `${unseen.join(", ")}, which was not read: say so only of pages `
    + "that were read, or open them first";
}
