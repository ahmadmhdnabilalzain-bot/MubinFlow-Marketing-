// What the chat gives its browser, and the check on what a reply says
// was seen (LEDGER 5dq). The addresses the client gave come from their
// own turns and their sign-up only, never from what the model recorded.
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingBrowser, type MarketingBrowser }
  from "./intake-chat-browse";
import {
  marketingAddressesIn, marketingUnseen,
} from "./intake-chat-guard";
import type { MarketingIntakeAgentTurn } from "./intake-chat-apply";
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
  // the client's site is the one they recorded as theirs: a page they
  // merely like is another's
  const site = st.floor["site"]?.value;
  const own = st.study?.address ?? (site === "none" ? undefined
    : site ?? given.flatMap(marketingAddressesIn)[0]);
  return marketingBrowser({ ports: d.ports, client: st.client,
    order: st.order, given, ...(own ? { own } : {}),
    ...(d.pictures ? { pictures: d.pictures } : {}),
    ...(d.listing ? { listing: d.listing } : {}),
    ...(d.search ? { search: d.search } : {}),
    told: () => d.step?.("reading-site") });
}

/** Why the turn goes back, or null: it says a page was seen, or fills
 * a line from one, that the record holds no reading of. */
export async function marketingTurnFault(d: MarketingIntakeChatDeps,
  st: State, t: MarketingIntakeAgentTurn): Promise<string | null> {
  const from = (t.found ?? []).flatMap((f) => f.from)
    .filter((a) => a !== "google-listing");
  const say = typeof t.say === "string" ? t.say : JSON.stringify(t.say);
  const unseen = await marketingUnseen({ ports: d.ports,
    client: st.client, order: st.order },
  [say, ...from.map((a) => `I read ${a} today.`)].join("\n"));
  return unseen.length === 0 ? null : "you said you saw "
    + `${unseen.join(", ")}, which was not read: say so only of pages `
    + "that were read, or open them first";
}
