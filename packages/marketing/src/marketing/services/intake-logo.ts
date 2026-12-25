// The logo order before payment: code writes the stamp's exact words and
// the health statement into the list the client approves, and holds an
// order that could not be made after payment.
import {
  marketingLogoHolds, marketingLogoLines, marketingLogoOwnList,
  type MarketingDeliverables, type MarketingIntakeChatState,
} from "@payroll/contract";
import {
  marketingDeliverablesHash, marketingIntakeSet, marketingIsConfirmWord,
} from "./intake-chat-sets";

type State = Pick<MarketingIntakeChatState, "service" | "floor" | "sector">;

const values = (floor: MarketingIntakeChatState["floor"]) =>
  Object.fromEntries(Object.entries(floor).map(([k, v]) => [k, v.value]));
const yes = (say: string) =>
  marketingIsConfirmWord(marketingIntakeSet("logo-identity"), say);

/** The agent's list with the order's own lines, or the list as it is. */
export function marketingLogoListed(service: string,
  d: MarketingDeliverables | undefined,
  floor: MarketingIntakeChatState["floor"], sector: string | undefined):
MarketingDeliverables | undefined {
  if (!d || service !== "logo-identity") return d;
  const list = [...marketingLogoOwnList(d.list),
    ...marketingLogoLines(values(floor), sector, yes)];
  const sha256 = marketingDeliverablesHash(list);
  return sha256 === d.sha256 ? d : { list, sha256 };
}

export const marketingLogoHoldsOf = (st: State): string[] =>
  st.service === "logo-identity"
    ? marketingLogoHolds(values(st.floor), st.sector, yes) : [];

/** What a ready reply must also show the client: the order's own lines
 * that the agent's words do not hold. */
export function marketingLogoUnsaid(say: string,
  d: MarketingDeliverables | undefined): string {
  if (!d) return say;
  const own = new Set(marketingLogoOwnList(d.list));
  const add = d.list.filter((l) => !own.has(l) && !say.includes(l));
  return add.length ? `${say}\n${add.join("\n")}` : say;
}
