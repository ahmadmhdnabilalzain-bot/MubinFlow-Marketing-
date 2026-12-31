// A request that failed is filed on the team's queue for the agent whose
// door it is (door-seats.ts), one matter a route until it is cleared.
import { rowSeat } from "@payroll/contract";
import { fileMatter } from "@payroll/marketing-worker-service/team-matter";
import type { ServiceRecords } from "@payroll/marketing-worker-service";
import { doorSeat } from "./door-seats";

const fromHost = async (): Promise<ServiceRecords | null> => {
  const { kit } = await import("./host");
  return (await kit()).records ?? null;
};

/** Never throws: the hook has already logged the error itself. */
export async function tellDoor(ctx: { routePath?: string },
  records: () => Promise<ServiceRecords | null> = fromHost,
  now: () => string = () => new Date().toISOString()): Promise<void> {
  const route = ctx.routePath;
  const seat = route ? doorSeat(route) : undefined;
  if (!route || !seat) return;
  try {
    const r = await records();
    if (!r) return;
    await fileMatter({ records: r } as never, `host/door/${route}`, {
      client: "host", kind: "triage", at: now(),
      seat: rowSeat(seat, `the door ${route}`),
      reasons: [`a request of ${route} failed; the log has the error`] });
  } catch (x) {
    console.warn(`door not told: ${String(x)}`);
  }
}
