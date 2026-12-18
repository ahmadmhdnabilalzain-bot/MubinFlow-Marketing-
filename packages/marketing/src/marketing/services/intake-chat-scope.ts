// The three guardrails of an order conversation (LEDGER 4pj) as the
// code takes them from an agent turn: the client's reference sites (or
// the style direction it picked instead), which assets it lacks, and
// the exact list of what will be delivered. Each returns the new value
// and why the turn is refused, if it is.
import type {
  MarketingBenchmark, MarketingDeliverables, MarketingIntakeChatState,
} from "@payroll/contract";
import {
  marketingChatAddress, marketingChatClean,
} from "./intake-chat-fields";
import {
  marketingDeliverablesHash, marketingIntakeSet,
} from "./intake-chat-sets";
import type { MarketingIntakeAgentTurn } from "./intake-chat-apply";

type Result<T> = { value: T; changed: boolean; problems: string[] };

/** The reference sites the client named; the turn's list replaces the
 * last one. A site is a web address and what the client likes. */
export function marketingScopeBenchmarks(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn, spoke: boolean): Result<MarketingBenchmark[]> {
  if (t.benchmarks === undefined) {
    return { value: st.benchmarks, changed: false, problems: [] };
  }
  const problems: string[] = [];
  const seen = new Set<string>();
  const value: MarketingBenchmark[] = [];
  if (!spoke) problems.push("no reference site is recorded before the "
    + "client speaks");
  for (const b of t.benchmarks) {
    const url = marketingChatAddress(b.url);
    const like = marketingChatClean(b.like, 300);
    if (!url) problems.push(`"${b.url.slice(0, 60)}" is not a web address`);
    else if (like === "") problems.push(`${url}: say what the client `
      + "likes about it");
    else if (!seen.has(url)) { seen.add(url); value.push({ url, like }); }
  }
  if (value.length > 5) problems.push("at most 5 reference sites");
  const same = JSON.stringify(value) === JSON.stringify(st.benchmarks);
  return { value, changed: !same, problems };
}

/** The style direction picked: one of the set's three, by id. */
export function marketingScopeDirection(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn, spoke: boolean):
Result<string | undefined> {
  if (t.directionPick === undefined) {
    return { value: st.directionPicked, changed: false, problems: [] };
  }
  const ids = marketingIntakeSet(st.service).guardrails.directions
    .map((d) => d.id);
  const pick = marketingChatClean(t.directionPick, 40);
  const problems = !spoke ? ["no direction is recorded before the "
    + "client speaks"] : ids.includes(pick) ? []
    : [`directionPick is one of: ${ids.join(", ")}`];
  return { value: problems.length > 0 ? st.directionPicked : pick,
    changed: problems.length === 0 && pick !== st.directionPicked,
    problems };
}

/** Which assets the client lacks: recorded when given, never guessed. */
export function marketingScopeAssets(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn, spoke: boolean):
Result<MarketingIntakeChatState["assetsMissing"]> {
  if (t.assets === undefined) {
    return { value: st.assetsMissing, changed: false, problems: [] };
  }
  const a = t.assets;
  const ok = typeof a.copy === "boolean" && typeof a.photos === "boolean"
    && typeof a.logo === "boolean";
  const problems = !spoke ? ["assets are not recorded before the "
    + "client speaks"] : ok ? [] : ["assets: say true or false for each "
    + "of copy, photos and logo"];
  const value = problems.length > 0 ? st.assetsMissing
    : { copy: a.copy, photos: a.photos, logo: a.logo };
  return { value, changed: JSON.stringify(value)
    !== JSON.stringify(st.assetsMissing), problems };
}

/** The deliverable list. A list with other lines is a new list, with
 * no confirmation; the same lines keep theirs. */
export function marketingScopeList(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn, spoke: boolean):
Result<MarketingDeliverables | undefined> {
  if (t.deliverables === undefined) {
    return { value: st.deliverables, changed: false, problems: [] };
  }
  const list = t.deliverables.map((l) => marketingChatClean(l, 300))
    .filter(Boolean);
  const problems = !spoke ? ["no list is recorded before the client "
    + "speaks"] : list.length < 1 || list.length > 30
    ? ["deliverables: 1 to 30 lines, one deliverable each"] : [];
  if (problems.length > 0) {
    return { value: st.deliverables, changed: false, problems };
  }
  const sha256 = marketingDeliverablesHash(list);
  if (st.deliverables?.sha256 === sha256) {
    return { value: st.deliverables, changed: false, problems: [] };
  }
  return { value: { list, sha256 }, changed: true, problems: [] };
}

const squash = (s: string) => s.normalize("NFKC").toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** The lines of the list that what the agent says does not show
 * (compared by their words, not by punctuation or numbering). */
export function marketingScopeMissing(say: string,
  d: MarketingDeliverables | undefined): string[] {
  if (d === undefined) return ["(no list set)"];
  const flat = ` ${squash(say)} `;
  return d.list.filter((l) => !flat.includes(` ${squash(l)} `));
}

/** Whether what the agent says shows every line of the list. */
export const marketingScopeReadBack = (say: string,
  d: MarketingDeliverables | undefined): boolean =>
  marketingScopeMissing(say, d).length === 0;
