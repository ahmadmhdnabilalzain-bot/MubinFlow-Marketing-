// The chat browser's calls, recorded per order with what each could
// have cost, and the second named way to a social profile: the wired
// figures source, asked once a profile for its numbers and posts
// (LEDGER 5dq).
import { MarketingPlatform, marketingLinkedOf } from "@payroll/contract";
import type { MarketingPorts } from "../ports";
import {
  MARKETING_FIGURES_NOT_READ, marketingPriceStale,
} from "./price-stale";

/** A company as its Google listing gives it; reviewers unnamed. */
export type MarketingListedPlace = {
  id: string; name: string; address: string; phone: string;
  hours: string[]; rating: number | null; ratings: number | null;
  website: string | null; status: string; mapsAddress: string | null;
  reviews: { stars: number | null; words: string; day: string }[];
};
/** Finds a company's listing; `micros` is what the search could cost. */
export type MarketingListingFinder = (query: string,
  reviews?: boolean) => Promise<
  | { ok: true; places: MarketingListedPlace[]; micros: number }
  | { ok: false; message: string; micros?: number }>;
/** A web search, counted and priced. */
export type MarketingChatSearch = (words: string) => Promise<
  | { ok: true; results: { title: string; address: string }[];
    micros: number }
  | { ok: false; message: string; micros?: number }>;

type Ports = Pick<MarketingPorts, "store" | "clock" | "publicFigures">;
export type MarketingCalls =
  { ports: Ports; client: string; order: string };
export type MarketingTool = "web_read" | "web_capture" | "public_figures"
  | "places" | "search";
type Extra = { micros?: number; refused?: string; answer?: string;
  seen?: string[]; pictures?: string[] };

/** Posts asked of a profile, and how far back they are asked for. */
const POSTS = 12;
const BACK_MS = 180 * 86_400_000;

const taskOf = (order: string) => `intake:${order}`;

export async function marketingBrowseUses(c: MarketingCalls) {
  const l = await c.ports.store.list(c.client, "web-use",
    (x) => x.task === taskOf(c.order));
  if (!l.ok) throw new Error("the earlier calls cannot be read");
  return l.records.map((r) => r.record);
}

/** What the chat has opened, looked at and paid for. */
export async function marketingBrowseCount(ports: Ports, client: string,
  order: string) {
  const u = await marketingBrowseUses({ ports, client, order });
  const of = (t: string) => u.filter((x) => x.tool === t).length;
  return { reads: of("web_read"), looks: of("web_capture"),
    figures: of("public_figures"), listings: of("places"),
    searches: of("search"),
    micros: u.reduce((n, x) => n + (x.micros ?? 0), 0) };
}

/** Records one call of the chat and how it went. */
export async function marketingBrowseRecord(c: MarketingCalls,
  tool: MarketingTool, address: string, extra: Extra = {}) {
  const now = await c.ports.clock.now();
  if (!now.ok) throw new Error("the time could not be read");
  const n = (await marketingBrowseUses(c)).length + 1;
  const w = await c.ports.store.create(c.client, "web-use", {
    client: c.client, task: taskOf(c.order), n, tool, address,
    at: now.instant, ...extra });
  if (!w.ok) throw new Error("the call could not be recorded");
}

type Out = { ok: boolean; micros?: number; message?: string };

async function since(c: MarketingCalls) {
  const now = await c.ports.clock.now();
  return now.ok ? new Date(Date.parse(now.instant) - BACK_MS)
    .toISOString() : undefined;
}

async function asked(c: MarketingCalls, platform: MarketingPlatform,
  handle: string) {
  const source = c.ports.publicFigures;
  const who = { platform, handle };
  const a = await source.account(c.client, who);
  if (!a.ok) {
    await marketingPriceStale(c.ports, c.client, platform, a.message);
    return { value: { refused: a.message,
      notRead: MARKETING_FIGURES_NOT_READ }, spent: (a as Out).micros };
  }
  let spent = (a as Out).micros ?? 0;
  const from = await since(c);
  if (from === undefined) return { value: { account: a.account }, spent };
  const p = await source.posts(c.client,
    { ...who, since: from, max: POSTS });
  spent += (p as Out).micros ?? 0;
  return { spent, value: { account: a.account, ...(p.ok
    ? { posts: p.posts, postsNotRead: p.notRead }
    : { postsRefused: p.message }) } };
}

/** A profile's numbers and posts where a source serves its platform;
 * a profile already asked about is answered from what was kept. */
export async function marketingBrowseFigures(c: MarketingCalls,
  address: string): Promise<object | undefined> {
  const what = marketingLinkedOf(address);
  const platform = MarketingPlatform.safeParse(what?.platform);
  if (what?.kind !== "social" || what.handle === null || !platform.success
    || !await c.ports.publicFigures.can(c.client, platform.data)) {
    return undefined;
  }
  const handle = what.handle.toLowerCase();
  const name = `figures:${platform.data}:${handle}`;
  const had = (await marketingBrowseUses(c)).find((u) =>
    u.tool === "public_figures" && u.address === name);
  if (had?.answer) return JSON.parse(had.answer) as object;
  const got = await asked(c, platform.data, handle);
  await marketingBrowseRecord(c, "public_figures", name, {
    micros: got.spent ?? 0, answer: JSON.stringify(got.value) });
  return got.value;
}
