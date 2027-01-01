// A calendar's slot id, and a paid plan's campaign name, are given once
// per client, for ever: each becomes the id of a piece, its post and its
// files. A calendar or plan that uses one another order's already holds
// is held, naming each and the next free one. A new version of the same
// document keeps its own, and so does a later month of one ads order.
import type { MarketingArtifactSubmitInput } from "@payroll/contract";
import { marketingCampaignKey } from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";
import { marketingClientOrders, marketingSameOrder, type MarketingWork }
  from "./order-of";
import { marketingSlotKey } from "./piece-work";
import { marketingAskWhich } from "./which-order";
import { marketingKeptAll } from "./talks-read";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

type Body = { postSlots?: { id?: unknown }[];
  structure?: { campaigns?: { name?: unknown }[] } };

const writtenOf = (artifact: string, body: Body) =>
  artifact === "content-calendar"
    ? (body.postSlots ?? []).map((s) => String(s.id))
    : (body.structure?.campaigns ?? []).map((c) => String(c.name));

/** Two names of one plan that make one key, or null. */
function twice(body: Body): string | null {
  const seen = new Map<string, string>();
  for (const name of writtenOf("paid-media-plan", body)) {
    const key = marketingCampaignKey(name);
    const first = seen.get(key);
    if (key && first !== undefined) return `${first} and ${name}`;
    seen.set(key, name);
  }
  return null;
}

/** The keys a body takes: how each is written, by its one spelling. */
function keysOf(artifact: string, body: Body): Map<string, string> {
  const written = writtenOf(artifact, body);
  const key = artifact === "content-calendar"
    ? marketingSlotKey : marketingCampaignKey;
  return new Map(written.map((w) => [key(w), w]));
}

/** The next free id after every one taken: a slot's number goes up in
 * its own month; a campaign's name takes a number. */
function nextFree(artifact: string, was: string, taken: Set<string>) {
  const slot = artifact === "content-calendar"
    ? /^(.*_)(\d{3})$/.exec(was) : null;
  const make = (n: number) => slot
    ? `${slot[1]}${String(n).padStart(3, "0")}` : `${was} ${n}`;
  const key = artifact === "content-calendar"
    ? marketingSlotKey : marketingCampaignKey;
  let n = slot ? 1 : 2;
  while (taken.has(key(make(n)))) n += 1;
  taken.add(key(make(n)));
  return make(n);
}

/** A calendar or paid plan is of one order: a task with none files none,
 * save a new version of one already on file without. */
async function noOrder(env: MarketingToolEnv, tx: MarketingStoreOps,
  i: MarketingArtifactSubmitInput) {
  const { client, task } = env.run;
  if (task.jobNumber !== undefined) return null;
  const { artifact, version } = i.document.envelope;
  const [orders, before] = await Promise.all([
    marketingClientOrders(tx, client).catch(() => null),
    tx.list(client, "document", (d) => d.envelope.artifact === artifact
      && d.envelope.version < version && d.period === task.period)]);
  if (!orders || !before.ok) {
    return marketingToolNo("store-failed", "the orders could not be read: "
      + "submit it again");
  }
  if (orders.length === 0 || before.records.length > 0) return null;
  if (!await marketingAskWhich({ ...env, ports: { ...env.ports,
    store: tx as never } }, artifact,
    orders.map((o) => o.jobNumber!).sort())) {
    return marketingToolNo("store-failed", "the question was not kept: "
      + "submit it again");
  }
  return marketingToolNo("not-ready", "held: this task has no order, and "
    + "a calendar or paid plan is filed for one order; the account manager "
    + "says which: end your run");
}

/** The refusal of a calendar or paid plan that takes another order's id,
 * or null. */
export async function marketingIdsCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: MarketingArtifactSubmitInput) {
  const artifact = i.document.envelope.artifact;
  if (artifact !== "content-calendar" && artifact !== "paid-media-plan") {
    return null;
  }
  const { client, task } = env.run;
  const both = artifact === "paid-media-plan"
    ? twice(i.document.body as Body) : null;
  if (both) {
    return marketingToolNo("not-ready", `held: ${both} make one campaign `
      + "key; give each campaign a name of its own");
  }
  const none = await noOrder(env, tx, i);
  if (none) return none;
  const l = await marketingKeptAll(tx, client, "document",
    (d) => d.envelope.artifact === artifact);
  if (l.is === "unread") {
    return marketingToolNo("store-failed", "the ids already given could "
      + "not be read: submit it again");
  }
  const mine: MarketingWork = task;
  const theirs = new Set<string>();
  const own = new Set<string>();
  const orders = await marketingClientOrders(tx, client);
  for (const { record } of l.records) {
    // a campaign goes on into its order's next month under its name; a
    // slot id is new in every period
    const same = artifact === "paid-media-plan" && record.jobNumber
      && task.jobNumber ? record.jobNumber === task.jobNumber
      : marketingSameOrder(record, mine, orders) === "yes"
        && record.period === task.period;
    for (const k of keysOf(artifact, record.body as Body).keys()) {
      (same ? own : theirs).add(k);
    }
  }
  const asked = keysOf(artifact, i.document.body as Body);
  const clash = [...asked].filter(([k]) => theirs.has(k) && !own.has(k));
  if (clash.length === 0) return null;
  const taken = new Set([...theirs, ...own, ...asked.keys()]);
  const said = clash.map(([, w]) =>
    `${w} (use ${nextFree(artifact, w, taken)})`).join(", ");
  return marketingToolNo("not-ready", "held: already used by another "
    + `calendar or plan of this client: ${said}. An id is given once, `
    + "for ever; file it again with the free ones in every table");
}
