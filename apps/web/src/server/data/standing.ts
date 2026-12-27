// The operator's view: every client's standing on one screen, with its
// open alarms and their age; and one client's page.
import { overall, type Standing } from "../../client/figures";
import { kit } from "../host";
import { marketingRowOpen } from "@payroll/engine/marketing";
import type { Seat } from "../seat";
import { no, yes, type Result } from "./common";

export type StandingRow = {
  client: string; nameEn: string; nameAr: string; standing: Standing;
  targets: { platform: string; measure: string; standing: Standing;
    day: string }[];
  openAlarms: number; oldestDays: number; escalated: number;
};

/** One client's row: the stored standings and alarms, nothing more. */
async function rowOf(client: string, now: string): Promise<StandingRow> {
  const k = await kit();
  const s = k.ports.store;
  const [p, st, al] = await Promise.all([s.get(client, "profile", client),
    s.list(client, "standing"), s.list(client, "alarm")]);
  const targets = (st.ok ? st.records : []).map((x) => ({
    platform: x.record.platform, measure: x.record.measure,
    standing: x.record.standing, day: x.record.day }));
  const open = (al.ok ? al.records : []).map((x) => x.record)
    .filter(marketingRowOpen);
  const oldest = open.reduce((m, a) =>
    Math.min(m, Date.parse(a.raisedAt)), Date.parse(now));
  return { client, nameEn: p.ok ? p.record.names.en : client,
    nameAr: p.ok ? p.record.names.ar ?? "" : "",
    standing: overall(targets.map((t) => t.standing)), targets,
    openAlarms: open.length,
    oldestDays: open.length
      ? Math.floor((Date.parse(now) - oldest) / 86_400_000) : 0,
    escalated: open.filter((a) => a.escalatedAt).length };
}

const ORDER: Standing[] = ["behind", "not-read", "on-the-path", "ahead"];

/** Every client's standing, the ones behind first. Operator only. */
export async function standingBoard(seat: Seat):
  Promise<Result<StandingRow[]>> {
  if (seat.reader !== "operator") {
    return no("wrong-role", "Only the operator reads every client.");
  }
  const k = await kit();
  const ids = await k.ports.store.operatorViewClientIds();
  if (!ids.ok) return no(ids.code, ids.message);
  const n = await k.ports.clock.now();
  const now = n.ok ? n.instant : new Date().toISOString();
  const rows = await Promise.all(ids.clients.map((c) => rowOf(c, now)));
  return yes(rows.sort((a, b) => ORDER.indexOf(a.standing)
    - ORDER.indexOf(b.standing) || b.openAlarms - a.openAlarms));
}
