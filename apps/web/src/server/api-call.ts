// A page reads through the API's own handlers: the same functions the
// /api/v1 routes run, so the web and a mobile app cannot read
// differently (LEDGER 4qu).
import type { ApiSeat, In, RunFor } from "@payroll/marketing-client-api";
import { apiPorts } from "./api-ports";
import type { Seat } from "./seat";

export type Read<T> = { ok: true; value: T }
  | { ok: false; code: string; message: string };

/** Runs one handler for the seat and gives back its body. */
export async function readApi<T>(run: RunFor, seat: Seat,
  input: In = {}): Promise<Read<T>> {
  const o = await run(apiPorts, seat as ApiSeat, input);
  if (o.status === 200) return { ok: true, value: o.body as T };
  const e = (o.body as { error?: { code: string; message: string } })
    .error;
  return { ok: false, code: e?.code ?? "refused",
    message: e?.message ?? "not available" };
}
