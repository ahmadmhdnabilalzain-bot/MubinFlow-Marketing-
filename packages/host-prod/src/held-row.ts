// A matter our team must act on has a row on its list, which a restart
// keeps; the notice beside it is kept in memory only.
import {
  marketingHeldOver, marketingStandingRow,
} from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";

type Rows = Pick<ProdHost, "ports" | "time">;

export async function heldRow(h: Rows, client: string, subject: string,
  what: string, head: string, why: string,
  /** The order's job the row is about: an answer wakes that order. */
  order?: string): Promise<void> {
  const stood = await marketingStandingRow(h.ports.store, client,
    { subject, what, head, why, order }, h.time.iso());
  // not filed: the step fails and is tried again
  if (stood === "failed") throw new Error(`no row for ${subject}`);
}

/** The matter is solved: its row is gone. */
export async function rowOver(h: Rows, client: string, subject: string,
  why: string): Promise<void> {
  if (!await marketingHeldOver(h.ports.store, client, subject, why,
    h.time.iso())) throw new Error(`the row ${subject} was not closed`);
}
