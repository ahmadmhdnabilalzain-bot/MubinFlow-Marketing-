// A campaign already running keeps its cap when the client changes the
// budget: the account manager is told on one row, which closes when the
// plan and the campaign agree again, or by an answer declining it.
import { createHash } from "node:crypto";
import { marketingHeldAlarm } from "@payroll/marketing/marketing";
import type { AdsRun } from "./ads-core";
import type { AdsPlan } from "./ads-ports";

const hash = (s: string) =>
  createHash("sha256").update(s).digest("hex").slice(0, 16);

/** The running platforms whose share `now` asks to change. */
const changed = (r: AdsRun, old: AdsPlan, now: AdsPlan) =>
  old.platforms.flatMap((a) => {
    const b = now.platforms.find((p) => p.platform === a.platform);
    const moved = !b || b.dailyAed !== a.dailyAed
      || b.totalAed !== a.totalAed;
    return r.s.launched[a.platform] && moved
      ? [`${a.platform}: AED ${a.dailyAed} a day runs, AED ${
        b?.dailyAed ?? 0} asked`] : [];
  });

/** Raises the row for `now`; with no new plan, closes what stands. */
export async function budgetRows(r: AdsRun, old?: AdsPlan, now?: AdsPlan) {
  const store = r.e.host.ports.store;
  const name = `ads budget ${hash(r.order)}`;
  const lines = old && now ? changed(r, old, now) : [];
  if (lines.length) {
    if (!await marketingHeldAlarm(store, r.client,
      `${name} ${hash(lines.join())}`, "your ad budget",
      `order ${r.order}: the client changed the budget, the running `
        + `campaign still has the old one (${lines.join("; ")})`,
      r.at, "ads")) {
      throw new Error(`nobody was told of the budget of ${r.order}`);
    }
    return;
  }
  const open = await store.list(r.client, "alarm", (a) =>
    a.subject.startsWith(name) && a.closedAt === undefined
    && a.answer === undefined);
  if (!open.ok) return;
  for (const { record, version } of open.records) {
    await store.replace(r.client, "alarm", { ...record, closedAt: r.at },
      version);
  }
}
