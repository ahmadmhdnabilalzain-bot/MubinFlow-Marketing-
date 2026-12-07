// Which way the agents run, and the answer says which. With the key
// stored, the metered interface; without it, the present way (the
// vendor's own client) stands.
import type { ModelSession } from "@payroll/marketing-runner";
import { meteredSession, type MeteredConfig } from "./metered-session";

export type Chosen = { mode: "metered" | "present"; session: ModelSession;
  why: string };

/** Picks the metered session when the key can be opened. */
export async function chooseSession(c: MeteredConfig,
  present: ModelSession): Promise<Chosen> {
  let opened = false;
  try {
    opened = !!c.key.ref
      && (await c.secrets.open(c.holder, c.key.ref, c.cap)).ok;
  } catch { opened = false; }
  return opened
    ? { mode: "metered", session: meteredSession(c),
      why: "the key is stored; the agents run on the metered interface" }
    : { mode: "present", session: present, why: `the secret "${c.key.name}"`
      + " is not stored; the present way of running stands" };
}
