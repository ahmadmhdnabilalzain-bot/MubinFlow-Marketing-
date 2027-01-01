// The files one order exported for a slot's platform, for its post:
// never another order's (piece-work.ts).
import type { MarketingFinishingAct, MarketingPost,
  MarketingStoredDocument } from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingPieceIdOf } from "./piece-id";
import { marketingClientOrders, marketingOrderSaid, marketingSameOrder,
  marketingTagWork, marketingWorkTag, type MarketingWork }
  from "./order-of";
import { marketingPieceKeyIn, marketingSlotKey }
  from "./piece-work";
import { marketingActsOf } from "./records-act";

type Doc = MarketingStoredDocument;
const DELIVERABLE = new Set<string>(["design-deliverable",
  "video-deliverable"]);

type Files = { media: string[]; unknown: boolean;
  classes: NonNullable<MarketingPost["rateClass"]>[];
  holds: NonNullable<MarketingPost["holds"]> };

type Act = MarketingFinishingAct;

/** The order of an export that names none, found through the record: the
 * maker's task whose run made it. Nothing else says it. */
async function madeFor(s: MarketingStoreOps, client: string, key: string,
  a: Act): Promise<MarketingWork> {
  const [tasks, runs] = await Promise.all([
    s.list(client, "task", (t) => DELIVERABLE.has(t.artifact)
      && marketingSlotKey(t.key ?? "") === key),
    s.list(client, "agent-run")]);
  if (!tasks.ok || !runs.ok) {
    throw new Error("an export's order could not be read");
  }
  const at = Date.parse(a.at);
  const ran = new Set(runs.records.filter(({ record: r }) =>
    Date.parse(r.startedAt) <= at && at <= Date.parse(r.endedAt ?? a.at))
    .map((r) => r.record.task));
  const rows = tasks.records.map((t) => t.record)
    .filter((t) => ran.has(t.id));
  // one name only: records with a job and without are never joined
  if (new Set(rows.map(marketingWorkTag)).size === 1) return rows[0]!;
  return {};
}

/** The files this order exported for a platform, and the frame-rate
 * classes their exports named. `untold`: the orders one of which an
 * export of this platform is of, where it cannot be told which. */
export async function marketingPostFiles(s: MarketingStoreOps,
  client: string, slot: { id: string; platform: string }, cal: Doc,
  many: boolean, version: number):
  Promise<Files & { untold: { subject: string; orders: string[] }[] }> {
  const key = marketingSlotKey(slot.id);
  const orders = await marketingClientOrders(s, client);
  const plain = marketingPieceIdOf(client, key, "slot");
  const own = marketingPieceIdOf(client,
    await marketingPieceKeyIn(s, client, key, cal), "slot");
  const all: Act[] = [];
  const untold: { subject: string; orders: string[] }[] = [];
  for (const piece of new Set([own, plain])) {
    for (const a of await marketingActsOf(s, client, piece)) {
      if ((a.act !== "export" && a.act !== "export-picture")
        || a.outcome !== "done" || a.file === undefined
        || !a.profile?.startsWith(`${slot.platform}.`)) continue;
      // a later order's own piece holds its work alone
      if (piece !== plain) { all.push(a); continue; }
      const of = a.work ? marketingTagWork(a.work)
        : orders.length > 1 ? await madeFor(s, client, key, a) : {};
      let same = marketingSameOrder(of, cal, orders);
      // one row for one export: its answer settles it for good
      const subject = `order export ${piece} ${a.n}`;
      if (same === "unknown") {
        const said = await marketingOrderSaid(s as never, client, subject);
        if (said) {
          // what names none is of the order the answer names
          same = (of.jobNumber ?? said) === (cal.jobNumber ?? said)
            ? "yes" : "no";
        }
      }
      if (same === "yes") all.push(a);
      if (same === "unknown") {
        untold.push({ subject, orders: orders.map(marketingWorkTag) });
      }
    }
  }
  const acts = all.sort((a, b) => a.n - b.n);
  // only a file known to be made from this version goes with it
  const unknown = acts.some((a) => a.docVersion === undefined);
  const mine = acts.filter((a) => a.docVersion === version);
  const files = [...new Set(mine.map((a) => a.file!))];
  const media = many ? files : files.slice(-1);
  const classes = media.flatMap((f) =>
    mine.filter((a) => a.file === f).at(-1)?.rateClass ?? []);
  const holds = Object.fromEntries(media.flatMap((f) => {
    const h = mine.filter((a) => a.file === f).at(-1)?.holds;
    return h ? [[f, h]] : [];
  }));
  return { media, classes: [...new Set(classes)], holds, unknown,
    untold };
}

export const MARKETING_OTHERS =
  "another order's work shares this slot's number, so ";

export const MARKETING_UNKNOWN = " from a version on record";
