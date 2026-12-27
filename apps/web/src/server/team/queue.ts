// The team's queue for a signed-in member (team/access.ts). Every read
// and act asks the seat first; a client's person is refused here as
// well as at the page.
import type {
  Act, QueueDetail, QueueItem,
} from "@payroll/marketing-host-prod/team-queue";
import type { ServiceRecords } from "@payroll/marketing-worker-service";
import { loadServer } from "../load";
import type { Seat } from "../seat";
import type * as Launch from "../team-launch-node";
import type * as Node from "../team-queue-node";
import { isTeamSeat, personOf } from "./access";

export type { Act, QueueDetail, QueueItem };

const node = () => loadServer<typeof Node>("team-queue-node.ts");
const launch = () => loadServer<typeof Launch>("team-launch-node.ts");

/** The records, for a team seat; null when the seat is not one or the
 * host keeps none. */
async function open(seat: Seat): Promise<ServiceRecords | null> {
  if (!isTeamSeat(seat)) return null;
  const { kit } = await import("../host");
  return (await kit()).records ?? (await node()).serviceRecords();
}

/** Every matter; null when the queue cannot be read. */
export async function teamQueue(seat: Seat):
Promise<QueueItem[] | null> {
  try {
    const r = await open(seat);
    return r ? await (await node()).listQueue(r) : null;
  } catch { return null; }
}

/** Null: not on the queue. "failed": it could not be read. */
export async function teamItem(seat: Seat, id: string):
Promise<QueueDetail | "failed" | null> {
  try {
    const r = await open(seat);
    return r ? await (await node()).queueDetail(r, id) : null;
  } catch { return "failed"; }
}

export type Move = "take" | "give-back" | "done";
export type Moved = { ok: true } | { ok: false;
  code: Extract<Act, { ok: false }>["code"] | "failed" };

export async function teamMove(seat: Seat, id: string, move: Move,
  note: string, at = new Date().toISOString(), seen?: string):
  Promise<Moved> {
  try {
    const r = await open(seat);
    if (!r) return { ok: false, code: "failed" };
    const q = await node();
    const who = personOf(seat);
    if (move === "take") return await q.takeItem(r, id, who, at, seen);
    if (move === "give-back") return await q.giveBack(r, id, who, at, seen);
    return await q.finishItem(r, id, who, note, at, seen);
  } catch { return { ok: false, code: "failed" }; }
}

/** A film answered: its matter closes at once, not at the next pass. */
export async function teamRelease(seat: Seat, id: string): Promise<void> {
  const r = await open(seat);
  if (r) await (await node()).releaseItem(r, id);
}

export async function teamSay(seat: Seat, id: string, reason: string) {
  const r = await open(seat);
  if (r) await (await node()).sayOnItem(r, id, reason);
}

/** The path of a social order's film, by its names alone: read from the
 * order's own folder. Null for no team seat or no such file. */
export async function teamFilmPath(seat: Seat, client: string,
  order: string, name: string): Promise<string | null> {
  const base = process.env["MARKETING_SOCIAL_DIR"];
  if (!isTeamSeat(seat) || !base) return null;
  const files = (await node()).socialFiles(base);
  return await files.path?.(client, order, name) ?? null;
}

export async function teamLaunchHeld(seat: Seat, client: string,
  job: string): Promise<boolean> {
  return isTeamSeat(seat) && (await launch()).launchHeld(client, job);
}

export async function teamHeldWhy(seat: Seat, client: string,
  job: string): Promise<string | null> {
  return isTeamSeat(seat) ? (await launch()).heldWhy(client, job) : null;
}

/** Lets a held launch be tried again; false when none is held. */
export async function teamRetryLaunch(seat: Seat, client: string,
  job: string): Promise<boolean> {
  return isTeamSeat(seat) && (await launch()).askRetry(client, job);
}
