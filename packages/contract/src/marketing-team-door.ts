// The door of every task that names its agent: a row on the team's
// queue, an alarm, a queued unit. One of the agents of the org (the
// generated list) is let through. What happens to any other name:
// - under a test runner it throws, so the fault is seen where it is made;
// - in production nothing of a client's is lost: the matter is still
//   filed, for the account manager, and the fault is logged as an error.
import { MarketingAgentId } from "./marketing-org";

/** The team's queue. Only this file writes to it. */
export const TEAM_QUEUE = "senior-queue";

/** Who takes a matter that names none of the agents, in production. */
const FALLBACK: MarketingAgentId = "account-manager";

const underTest = (): boolean => typeof process !== "undefined"
  && Boolean(process.env.VITEST || process.env.NODE_TEST_CONTEXT);

export function rowSeat(seat: unknown, what: string): MarketingAgentId {
  const got = MarketingAgentId.safeParse(seat);
  if (got.success) return got.data;
  const said = `${what} names ${String(seat)}, not one of the agents`;
  if (underTest()) throw new Error(said);
  console.error(`[door] ${said}: filed for the ${FALLBACK}`);
  return FALLBACK;
}

/** A row as it is opened. */
export type TeamRow = { client: string; kind: string; at: string;
  seat: MarketingAgentId; status: string; reasons?: string[] | undefined;
  [more: string]: unknown };

/** The records a row is written through. */
export type TeamRecords = {
  get<T>(collection: string, key: string): Promise<T | undefined>;
  put(collection: string, key: string, value: unknown): Promise<unknown>;
};
type Once = { putIfAbsent(collection: string, key: string,
  value: unknown): Promise<boolean> };

const checked = (key: string, row: TeamRow): TeamRow =>
  ({ ...row, seat: rowSeat(row.seat, `the team row ${key}`) });

/** Files a row, whatever stood under its key. */
export async function openTeamRow(records: TeamRecords, key: string,
  row: TeamRow): Promise<void> {
  await records.put(TEAM_QUEUE, key, checked(key, row));
}

/** Files a row unless its key is taken; true where it was filed. */
export function openTeamRowOnce(records: Once, key: string,
  row: TeamRow): Promise<boolean> {
  return records.putIfAbsent(TEAM_QUEUE, key, checked(key, row));
}

/** Changes a row that is there; false where there is none. A row filed
 * before rows named an agent stays as it is until one is given. */
export async function changeTeamRow(records: TeamRecords, key: string,
  patch: Partial<TeamRow>): Promise<boolean> {
  const had = await records.get<object>(TEAM_QUEUE, key);
  if (had === undefined) return false;
  await records.put(TEAM_QUEUE, key, { ...had, ...patch,
    ...("seat" in patch
      ? { seat: rowSeat(patch.seat, `the team row ${key}`) } : {}) });
  return true;
}

/** The store's own check, made by every record store on each write: a row
 * into the team's queue names one of the agents, however it got there.
 * `had` reads what stands under the key: an old row that names no seat
 * may be written again as it is. */
export async function seatedWrite(collection: string, key: string,
  value: unknown, had: () => Promise<unknown>): Promise<unknown> {
  if (collection !== TEAM_QUEUE) return value;
  const { seat } = (value ?? {}) as { seat?: unknown };
  if (seat === undefined) {
    const old = await had() as { seat?: unknown } | undefined;
    if (old !== undefined && old.seat === undefined) return value;
  }
  return { ...value as object,
    seat: rowSeat(seat, `the team row ${key}`) };
}
