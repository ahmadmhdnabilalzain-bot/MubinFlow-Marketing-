// The three guardrails of an order conversation (LEDGER 4pj) as the
// code takes them from an agent turn: the client's reference sites (or
// the style direction it picked instead), which assets it lacks, and
// the exact list of what will be delivered. Each returns the new value
// and why the turn is refused, if it is.
import {
  MARKETING_HANDLE_PLATFORMS, marketingLogoOwnList,
  marketingLogoStampWaits, marketingLogoUnstamped, type MarketingBenchmark,
  type MarketingDeliverables, type MarketingIntakeChatState,
} from "@payroll/contract";
import {
  marketingChatAddress, marketingChatClean,
} from "./intake-chat-fields";
import {
  marketingDeliverablesHash, marketingIntakeSet,
  marketingIsConfirmWord,
} from "./intake-chat-sets";
import type { MarketingIntakeAgentTurn } from "./intake-chat-apply";
import { marketingPlaceholderFaults } from "./intake-chat-facts";

type Result<T> = { value: T; changed: boolean; problems: string[] };

const flat = (s: string) => s.normalize("NFKC").toLowerCase();
/** A web address as the client would have typed it: no scheme, no
 * leading www, no closing slash. */
const bare = (u: string) => flat(u).replace(/^[a-z]+:\/\//, "")
  .replace(/^www\./, "").replace(/\/+$/, "");

/** Whether the client typed this address: the words are there and not
 * as part of a handle ("@name.studio" is not "name.studio"). */
function typedAsAddress(typed: string, addr: string): boolean {
  const esc = addr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^\\w@.-])${esc}`).test(typed);
}

/** An address we showed and the client said yes to (5dv). */
function confirmedShown(st: MarketingIntakeChatState, url: string) {
  const set = marketingIntakeSet(st.service);
  return st.turns.some((t, i) => t.from !== "client"
    && flat(t.text).includes(url)
    && marketingIsConfirmWord(set, st.turns[i + 1]?.text ?? ""));
}

/** The reference sites and accounts the client named; the turn's list
 * replaces the last one. A site is a web address that the client itself
 * typed in the chat, never one the agent made up; an account is a
 * handle with its platform and stays a handle. */
export function marketingScopeBenchmarks(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn, spoke: boolean): Result<MarketingBenchmark[]> {
  if (t.benchmarks === undefined) {
    return { value: st.benchmarks, changed: false, problems: [] };
  }
  const said = flat(st.turns.filter((x) => x.from === "client")
    .map((x) => x.text).join("\n"));
  const typed = said.replace(/https?:\/\/(www\.)?/g, "");
  const problems: string[] = [];
  const seen = new Set<string>();
  const value: MarketingBenchmark[] = [];
  if (!spoke) problems.push("no reference is recorded before the "
    + "client speaks");
  for (const b of t.benchmarks) {
    const like = marketingChatClean(b.like, 2000);
    if (like === "") problems.push("say what the client likes about "
      + "each reference");
    else if (b.name !== undefined && b.url === undefined) {
      const name = marketingChatClean(b.name, 200);
      if (name === "" || !said.includes(flat(name))) problems.push(
        `"${name}" is not a name the client typed`);
      else if (!seen.has(name)) { seen.add(name); value.push({ name, like }); }
    } else if (b.handle !== undefined) {
      const h = marketingChatClean(b.handle, 80).toLowerCase();
      const plat = MARKETING_HANDLE_PLATFORMS.find((p) => p === b.platform);
      if (!/^@[\w.]{1,60}$/.test(h) || !said.includes(h)) problems.push(
        `"${h.slice(0, 60)}" is not a handle the client typed`);
      else if (!plat) problems.push(`${h}: the platform is one of ${
        MARKETING_HANDLE_PLATFORMS.join(", ")}`);
      else if (!seen.has(h)) {
        seen.add(h); value.push({ handle: h, platform: plat, like });
      }
    } else {
      const url = marketingChatAddress(b.url ?? "");
      if (!url) problems.push(`"${String(b.url).slice(0, 60)}" is not a `
        + "web address; an account handle goes in `handle` with its "
        + "platform and is never made into a web address");
      else if (!typedAsAddress(typed, bare(url))
        && !confirmedShown(st, bare(url))) problems.push(`${url} is not `
        + "an address the client typed or said yes to: show it and have "
        + "them confirm it; keep an account as a handle");
      else if (!seen.has(url)) { seen.add(url); value.push({ url, like }); }
    }
  }
  const same = JSON.stringify(value) === JSON.stringify(st.benchmarks);
  return { value, changed: !same, problems };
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
  const list = t.deliverables.map((l) => marketingChatClean(l))
    .filter(Boolean);
  const problems = !spoke ? ["no list is recorded before the client "
    + "speaks"] : list.length < 1 || list.length > 30
    ? ["deliverables: 1 to 30 lines, one deliverable each"]
    : marketingPlaceholderFaults(list, st);
  if (problems.length > 0) {
    return { value: st.deliverables, changed: false, problems };
  }
  const sha256 = marketingDeliverablesHash(list);
  const was = st.deliverables && marketingLogoOwnList(st.deliverables.list);
  // a stamp that waits was taken out of the stored list
  const now = marketingLogoStampWaits(st.deliverables?.list ?? [])
    ? marketingLogoUnstamped(list) : list;
  if (was && marketingDeliverablesHash(was)
    === marketingDeliverablesHash(now)) {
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
  // the lines code wrote are shown by code, not asked of the agent
  return marketingLogoOwnList(d.list)
    .filter((l) => !flat.includes(` ${squash(l)} `));
}

/** Whether what the agent says shows every line of the list. */
export const marketingScopeReadBack = (say: string,
  d: MarketingDeliverables | undefined): boolean =>
  marketingScopeMissing(say, d).length === 0;
