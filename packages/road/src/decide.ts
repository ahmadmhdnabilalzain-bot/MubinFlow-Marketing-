// A person's decision, entered through the services a screen would
// call (the pilot's `enterOne`, over the road's services), signed in
// as that person. The decision goes in only when what it answers waits.
import { enterOne } from "../../pilot/src/enter";
import type { World } from "./world";

export type Waiting = { kind: string; artifact: string; version: number;
  key?: string; screen?: string; period?: string };

/** Enters one decision; returns what the services said. */
export async function decide(w: World, d: { client: string;
  period: string }, session: string, waiting: readonly Waiting[],
x: Record<string, unknown>) {
  const shim = { queue: w.services.queue, ports: w.ports,
    plan: w.services.plan, switches: w.services.switches,
    host: { capabilities: w.h.capabilities }, folder: "" };
  return enterOne(shim as never, d as never, { id: `road-${Date
    .now()}-${Math.random()}`, by: "owner", at: w.time.iso(), ...x } as
    never, session, waiting as never);
}
