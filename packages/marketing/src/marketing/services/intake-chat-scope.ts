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
} from "./intake-chat-sets";
import type { MarketingIntakeAgentTurn } from "./intake-chat-apply";
import { marketingConfirmed, marketingSaidYes } from "./intake-chat-examples";
import {
  marketingAddressForm, marketingAddressesIn,
} from "./intake-chat-guard";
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

/** What a kept example holds of the client's and the agent's words. */
const words = (b: { named?: string | undefined;
  dislikes?: string | undefined; saw?: string | undefined }) =>
  Object.fromEntries((["named", "dislikes", "saw"] as const).flatMap((k) => {
    const v = marketingChatClean(b[k] ?? "");
    return v ? [[k, v]] : [];
  }));

/** The yes this example was already recorded with. */
function heldYes(st: MarketingIntakeChatState,
  is: (b: MarketingBenchmark) => boolean) {
  return st.benchmarks.find((b) => b.confirmedBy && is(b))?.confirmedBy;
}

/** The reference sites and accounts the client named; the turn's list
 * replaces the last one. Each was typed by the client, or named by them,
 * shown to them and said yes to (5dv): never one the agent made up. An
 * account is a handle with its platform and stays a handle. */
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
    const like = marketingChatClean(b.like);
    if (like === "") problems.push("say what the client likes about "
      + "each reference");
<<<<<<< HEAD
    else if (b.handle !== undefined) {
      const h = marketingChatClean(b.handle).toLowerCase();
||||||| merged common ancestors
    else if (b.handle !== undefined) {
      const h = marketingChatClean(b.handle, 80).toLowerCase();
=======
    else if (b.url === undefined && b.handle === undefined) {
      const named = marketingChatClean(b.named ?? "");
      // typed by them here, or shown to them and said yes to
      const known = said.includes(flat(named)) || marketingSaidYes(st,
        (x) => flat(x).includes(flat(named)), b.confirm) !== null;
      if (named === "" || !known) problems.push(
        `"${named}" is not a name the client typed`);
      else if (!seen.has(named)) {
        seen.add(named); value.push({ named, like });
      }
    } else if (b.handle !== undefined) {
      const h = marketingChatClean(b.handle, 80).toLowerCase();
>>>>>>> origin/claude/w-fourth-join
      const plat = MARKETING_HANDLE_PLATFORMS.find((p) => p === b.platform);
<<<<<<< HEAD
      if (!/^@[\w.]{1,60}$/.test(h) || !said.includes(h)) problems.push(
        `"${h}" is not a handle the client typed`);
||||||| merged common ancestors
      if (!/^@[\w.]{1,60}$/.test(h) || !said.includes(h)) problems.push(
        `"${h.slice(0, 60)}" is not a handle the client typed`);
=======
      const by = said.includes(h) ? undefined
        : heldYes(st, (x) => "handle" in x && x.handle === h)
          ?? marketingConfirmed(st, b.named, (x) => flat(x).includes(h),
            b.confirm);
      if (!/^@[\w.]{1,60}$/.test(h) || by === null) problems.push(
        `"${h.slice(0, 60)}" is not a handle the client typed or `
        + "confirmed: show it and wait for their answer");
>>>>>>> origin/claude/w-fourth-join
      else if (!plat) problems.push(`${h}: the platform is one of ${
        MARKETING_HANDLE_PLATFORMS.join(", ")}`);
      else if (!seen.has(h)) {
        seen.add(h); value.push({ handle: h, platform: plat, like,
          ...words(b), ...(by ? { confirmedBy: by } : {}) });
      }
    } else {
      const url = marketingChatAddress(b.url ?? "");
<<<<<<< HEAD
      if (!url) problems.push(`"${String(b.url)}" is not a `
||||||| merged common ancestors
      if (!url) problems.push(`"${String(b.url).slice(0, 60)}" is not a `
=======
      const form = marketingAddressForm(url ?? "");
      const by = !url || typedAsAddress(typed, bare(url)) ? undefined
        : heldYes(st, (x) => "url" in x && x.url === url)
          ?? marketingConfirmed(st, b.named, (x) =>
            marketingAddressesIn(x).includes(form!), b.confirm);
      if (!url) problems.push(`"${String(b.url).slice(0, 60)}" is not a `
>>>>>>> origin/claude/w-fourth-join
        + "web address; an account handle goes in `handle` with its "
        + "platform and is never made into a web address");
      else if (by === null) problems.push(`${url} is not an address the `
        + "client typed or said yes to: show it, and put their words in "
        + "`confirm`; on no yes, ask again or record `named` alone");
      else if (!seen.has(url)) { seen.add(url); value.push({ url, like,
        ...words(b), ...(by ? { confirmedBy: by } : {}) }); }
    }
  }
  const same = JSON.stringify(value) === JSON.stringify(st.benchmarks);
  return { value, changed: !same, problems };
}

<<<<<<< HEAD
/** The style direction picked: one of the set's three, by id. */
export function marketingScopeDirection(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn, spoke: boolean):
Result<string | undefined> {
  if (t.directionPick === undefined) {
    return { value: st.directionPicked, changed: false, problems: [] };
  }
  const ids = marketingIntakeSet(st.service).guardrails.directions
    .map((d) => d.id);
  const pick = marketingChatClean(t.directionPick);
  const problems = !spoke ? ["no direction is recorded before the "
    + "client speaks"] : ids.includes(pick) ? []
    : [`directionPick is one of: ${ids.join(", ")}`];
  return { value: problems.length > 0 ? st.directionPicked : pick,
    changed: problems.length === 0 && pick !== st.directionPicked,
    problems };
||||||| merged common ancestors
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
=======
/** An example recorded answers the `references` line, whenever it was
 * named: it is not asked for again (5dv). The agent's own answer to the
 * line, once given, stands. */
export function marketingExamplesLine(
  floor: MarketingIntakeChatState["floor"],
  list: readonly MarketingBenchmark[], at: string):
MarketingIntakeChatState["floor"] {
  if (list.length === 0 || floor["references"] !== undefined) return floor;
  const value = list.map((b) => `${"url" in b ? b.url
    : "handle" in b ? b.handle : b.named}: ${b.like}`).join("; ");
  return { ...floor, references: { value, at } };
>>>>>>> origin/claude/w-fourth-join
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
