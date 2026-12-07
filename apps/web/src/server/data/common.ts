// The shared ground of the data functions: an answer that says why,
// and the check that the seat may read this client at all.
import type { MarketingRole } from "@payroll/contract";
import artifacts from "../../../../../org/artifacts.json";
import { kit } from "../host";
import type { HostKit } from "../kit";
import type { Seat } from "../seat";

export type Result<T> =
  | { ok: true; value: T }
  | { ok: false; code: string; message: string };

export const yes = <T>(value: T): Result<T> => ({ ok: true, value });
export const no = (code: string, message: string): Result<never> =>
  ({ ok: false, code, message });

const BOTH: readonly MarketingRole[] =
  ["client-owner", "client-member", "operator"];

/** The kit, if the seat's person may read this client: the Identity
 * port decides, as it does for every service. */
export async function seatFor(seat: Seat, client: string,
  roles: readonly MarketingRole[] = BOTH): Promise<Result<HostKit>> {
  const k = await kit();
  const r = await k.ports.identity.require(seat.session, client, roles);
  return r.ok ? yes(k) : no(r.code, r.message);
}

type Entry = { id: string; name: string; stage: string };
const BY_ID = new Map<string, Entry>(
  (artifacts.artifacts as unknown as Entry[]).map((a) => [a.id, a]));

/** The catalogue's name and stage of a document. */
export const catalogue = (artifact: string): Entry =>
  BY_ID.get(artifact) ?? { id: artifact, name: artifact, stage: "" };

/** Stage names in the order the work goes. */
export const STAGES = ["onboarding", "strategy", "planning",
  "production", "execution", "reporting", "optimisation", "operations"];
