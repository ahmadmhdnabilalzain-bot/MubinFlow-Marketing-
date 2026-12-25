// The chat browser's calls, counted per order, and the second named way
// to a social profile: the wired figures source, for its numbers and
// its posts (LEDGER 5dq). Each call to it is recorded with what it
// could have cost.
import {
  MarketingPlatform, marketingLinkedOf, marketingSiteIsSocial,
} from "@payroll/contract";
import type { MarketingPorts } from "../ports";

type Ports = Pick<MarketingPorts, "store" | "clock" | "publicFigures">;
export type MarketingCalls =
  { ports: Ports; client: string; order: string };
export type MarketingTool = "web_read" | "web_capture" | "public_figures";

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
    figures: of("public_figures"),
    micros: u.reduce((n, x) => n + (x.micros ?? 0), 0) };
}

/** Records one call of the chat; answers why it was not, or null. */
export async function marketingBrowseRecord(c: MarketingCalls,
  tool: MarketingTool, address: string, micros?: number) {
  const now = await c.ports.clock.now();
  if (!now.ok) return "the time could not be read";
  const social = tool !== "public_figures"
    && marketingSiteIsSocial(address);
  const n = (await marketingBrowseUses(c)).length + 1;
  const w = await c.ports.store.create(c.client, "web-use", {
    client: c.client, task: taskOf(c.order), n, tool, address,
    at: now.instant, ...(micros === undefined ? {} : { micros }),
    ...(social ? { glance: true as const } : {}) });
  return w.ok ? null : "the call could not be recorded";
}

type Out = { ok: boolean; micros?: number; message?: string };

/** The answer of one call to the source, recorded when it was made. */
async function priced(c: MarketingCalls, address: string, r: Out) {
  if (r.ok || r.micros !== undefined) {
    await marketingBrowseRecord(c, "public_figures", address,
      r.micros ?? 0);
  }
}

async function since(c: MarketingCalls) {
  const now = await c.ports.clock.now();
  return now.ok ? new Date(Date.parse(now.instant) - BACK_MS)
    .toISOString() : undefined;
}

/** A profile's numbers and posts, where a source serves its platform. */
export async function marketingBrowseFigures(c: MarketingCalls,
  address: string) {
  const what = marketingLinkedOf(address);
  const platform = MarketingPlatform.safeParse(what?.platform);
  const source = c.ports.publicFigures;
  if (what?.kind !== "social" || what.handle === null || !platform.success
    || !await source.can(c.client, platform.data)) return undefined;
  const who = { platform: platform.data, handle: what.handle };
  const a = await source.account(c.client, who);
  await priced(c, address, a as Out);
  if (!a.ok) return { refused: a.message };
  const from = await since(c);
  if (from === undefined) return { account: a.account };
  const p = await source.posts(c.client,
    { ...who, since: from, max: POSTS });
  await priced(c, address, p as Out);
  return { account: a.account, ...(p.ok
    ? { posts: p.posts, postsNotRead: p.notRead }
    : { postsRefused: p.message }) };
}
