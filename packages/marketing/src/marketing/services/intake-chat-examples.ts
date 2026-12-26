// The client's examples (LEDGER 5dv). A name is enough: the agent finds
// the page, shows its address, and the client says it is the one. Each is
// opened before it is recorded; what was seen is kept with the day and
// pictures, and a page that refused is taken from the client's words.
// What the client's answer meant is the agent's to read; that the address
// was shown and answered is held here.
import type {
  MarketingBenchmark, MarketingIntakeChatState,
} from "@payroll/contract";
import { marketingBrowseUses } from "./intake-chat-figures";
import {
  marketingAddressesIn, marketingProfileKey, marketingSamePage,
} from "./intake-chat-guard";
import type { MarketingIntakeAgentTurn } from "./intake-chat-apply";
import type { MarketingIntakeChatDeps } from "./intake-chat-types";

type State = MarketingIntakeChatState;
type Ref = { named?: string | undefined;
  url?: string | undefined; handle?: string | undefined;
  platform?: string | undefined };

/** The client's answer to what was shown, as the agent read it: the
 * confirmation every talk uses. Only a true one opens or records. */
export type MarketingSaidYes = { confirmed: boolean; words: string };

const flat = (s: string) => s.normalize("NFKC").toLowerCase()
  .replace(/\s+/g, " ").trim();

/** The client turn that said yes to what was shown: after the showing,
 * and holding the very words the agent read. Null without a true yes. */
export function marketingSaidYes(st: State,
  shows: (text: string) => boolean, yes: MarketingSaidYes | undefined):
string | null {
  const words = flat(yes?.words ?? "");
  if (yes?.confirmed !== true || words === "") return null;
  const at = st.turns.findIndex((t) => t.from === "agent" && shows(t.text));
  if (at < 0) return null;
  const said = st.turns.findIndex((t, i) => i > at && t.from === "client"
    && flat(t.text).includes(words));
  return said < 0 ? null : String(said);
}

/** The yes for an address the client did not type: they named it in
 * their words, it was shown, and they said yes to it. */
export function marketingConfirmed(st: State, named: string | undefined,
  shows: (text: string) => boolean, yes: MarketingSaidYes | undefined) {
  const words = flat(st.turns.filter((t) => t.from === "client")
    .map((t) => t.text).join(" "));
  if (!named || !words.includes(flat(named))) return null;
  return marketingSaidYes(st, shows, yes);
}

/** Whether the client said yes to this address, now or before. */
export const marketingYesFor = (st: State) => (address: string,
  yes?: MarketingSaidYes): boolean =>
  st.benchmarks.some((b) => b.confirmedBy && "url" in b
    && marketingSamePage(b.url, address))
  || marketingSaidYes(st, (x) => marketingAddressesIn(x)
    .some((a) => marketingSamePage(`https://${a}`, address)), yes) !== null;

/** Whether a call of this chat was about this example. */
function about(address: string, b: Ref): boolean {
  if (b.handle === undefined) {
    return b.url !== undefined && marketingSamePage(address, b.url);
  }
  const key = `${b.platform}:${b.handle.slice(1).toLowerCase()}`;
  return address === `figures:${key}`
    || marketingProfileKey(address) === key;
}

async function callsOf(d: MarketingIntakeChatDeps, st: State, b: Ref) {
  const uses = (await marketingBrowseUses({ ports: d.ports,
    client: st.client, order: st.order })).filter((u) =>
    u.tool !== "search" && u.tool !== "places" && about(u.address, b));
  return { seen: uses.filter((u) => u.refused === undefined),
    refused: uses.find((u) => u.refused !== undefined)?.refused };
}

const nameOf = (b: Ref) => b.url ?? b.handle ?? "the example";
/** A name with no page yet has nothing to open. */
const unfound = (b: Ref) => b.url === undefined && b.handle === undefined;

/** Why the turn goes back over its examples, or null. */
export async function marketingExampleFault(d: MarketingIntakeChatDeps,
  st: State, t: MarketingIntakeAgentTurn): Promise<string | null> {
  for (const b of t.benchmarks ?? []) {
    if (unfound(b)) continue;
    const { seen, refused } = await callsOf(d, st, b);
    if (seen.length === 0 && refused === undefined) {
      return `open ${nameOf(b)} before you record it`;
    }
    if (seen.length === 0 && b.saw) {
      return `you did not see ${nameOf(b)}: leave \`saw\` out, say so, `
        + "and ask for it in words or a screenshot";
    }
    if (seen.length > 0 && (!b.saw || !b.dislikes)) {
      return `${nameOf(b)}: tell the client what you saw, ask what they `
        + "like and what they do not want, and record `saw` and "
        + "`dislikes`";
    }
  }
  return null;
}

/** The examples with what the record holds of each: day, pictures, and
 * why a page was not seen. */
export async function marketingExamplesFilled(d: MarketingIntakeChatDeps,
  st: State): Promise<State> {
  const out: MarketingBenchmark[] = [];
  for (const b of st.benchmarks) {
    if (unfound(b)) { out.push(b); continue; }
    const { seen, refused } = await callsOf(d, st, b);
    const pictures = seen.flatMap((u) => u.pictures ?? []);
    const day = seen.at(-1)?.at.slice(0, 10);
    out.push({ ...b, ...(day ? { day } : {}),
      ...(pictures.length > 0 ? { pictures } : {}),
      ...(seen.length === 0 && refused ? { refused } : {}) });
  }
  return { ...st, benchmarks: out };
}
