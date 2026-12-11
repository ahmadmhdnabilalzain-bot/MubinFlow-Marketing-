// The operator's first-shot screen: the share of assets whose first
// paid attempt was used, and the waste by agent, service and cause,
// against the aim, the alarm and the minimum (LEDGER 4eb). Only the
// operator reads it. Sums are millionths of a dollar.
import {
  MARKETING_FIRST_SHOT_AIM, MARKETING_FIRST_SHOT_ALARM,
  MARKETING_FIRST_SHOT_MIN, marketingFirstShotReport,
  marketingStoreShotLedger, type ShotReport,
} from "@payroll/marketing/first-shot";
import { kit } from "../host";
import type { HostKit } from "../kit";
import type { Seat } from "../seat";
import { no, yes, type Result } from "./common";

export type FirstShotView = { report: ShotReport; aim: number;
  alarm: number; minimum: number };

/** The report over every client's waste log. */
export async function firstShotOf(k: HostKit):
  Promise<Result<FirstShotView>> {
  const rows = await marketingStoreShotLedger(k.ports.store).list();
  return yes({ report: marketingFirstShotReport(rows),
    aim: MARKETING_FIRST_SHOT_AIM, alarm: MARKETING_FIRST_SHOT_ALARM,
    minimum: MARKETING_FIRST_SHOT_MIN });
}

/** The first-shot screen. Operator only. */
export async function firstShotView(seat: Seat):
  Promise<Result<FirstShotView>> {
  if (seat.reader !== "operator") {
    return no("wrong-role", "Only the operator reads the first-shot rate.");
  }
  return firstShotOf(await kit());
}
