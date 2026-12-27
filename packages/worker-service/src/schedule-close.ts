// The scheduling order is over once every post is out or handed to the
// client, the period's report is sent and no campaign can still spend
// (LEDGER 5di). Read at every tick: a post released later opens it again.
import { HOUR, spent, type Run } from "./schedule-core";

const DAY = 24 * HOUR;

export async function closeWhenOver(r: Run): Promise<void> {
  const pieces = await r.p.content(r.client, r.order);
  // one with no yes is the content order's wait; its yes opens this again
  const out = pieces.length > 0 && pieces.every((x) => !x.approval
    && !r.s.sent[x.id] || r.s.sent[x.id]?.seen || spent(r.s, x.id));
  const told = r.s.reports.includes(r.cfg.periodStart)
    && Object.keys(r.s.sent).every((id) =>
      r.s.reported?.includes(id) ?? true);
  const c = r.s.campaign;
  const spending = c?.id !== undefined && !c.stopped && Date.parse(
    c.plan.startDate) + c.plan.days * DAY > Date.parse(r.at);
  if (out && told && !spending) r.s.done = true;
  else delete r.s.done;
}
