// What the chat gives its browser, and the check on what a reply says
// was seen (LEDGER 5dq). The addresses the client gave come from their
// own turns and their sign-up only, never from what the model recorded.
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingBrowser, type MarketingBrowser }
  from "./intake-chat-browse";
import {
  marketingAddressesIn, marketingUndeclared, marketingUnseen,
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

/** Why the turn goes back, or null: an address in the reply that is
 * not declared, or one declared as looked at (`checked`, or where a
 * line was found) that the record holds no reading of. */
export async function marketingTurnFault(d: MarketingIntakeChatDeps,
  st: State, t: MarketingIntakeAgentTurn): Promise<string | null> {
  const from = (t.found ?? []).flatMap((f) => f.from)
    .filter((a) => a !== "google-listing");
  const looked = [...t.checked ?? [], ...from];
  const say = typeof t.say === "string" ? t.say : JSON.stringify(t.say);
  const loose = marketingUndeclared(say, [...looked, ...t.mentioned ?? []]);
  if (loose.length > 0) {
    return `you wrote ${loose.join(", ")}: name each address in `
      + "`checked` if you say you looked at it, else in `mentioned`";
  }
  const unseen = await marketingUnseen({ ports: d.ports,
    client: st.client, order: st.order }, looked);
  return unseen.length === 0 ? null : "you declared "
    + `${unseen.join(", ")} as looked at, which was not read: open it `
    + "first, or move it to `mentioned` and do not say you saw it";
}
