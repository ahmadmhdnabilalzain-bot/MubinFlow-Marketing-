// A send carries one id, and the server acts on it once, however often
// it arrives (LEDGER 5bz): a resend after a lost answer changes nothing.
import type { ServiceRecords } from "@payroll/marketing-worker-service";

type Held = { state: "going" | "done" | "free"; at: number };
type Said = { ok: boolean; code?: string | undefined;
  message?: string | undefined };
/** After this long a send still "being taken" is taken to have died. */
const STALE_MS = 60_000;

export async function once<T extends Said>(records: ServiceRecords,
  key: string, now: () => number,
  act: () => Promise<T>): Promise<T | { ok: true }> {
  if (!records.change) throw new Error("these records cannot change");
  let mine = false;
  const held = await records.change<Held>("chat-sent", key, (h) => {
    if (h?.state === "done"
      || (h?.state === "going" && now() - h.at < STALE_MS)) return undefined;
    mine = true;
    return { state: "going", at: now() };
  });
  if (!mine) {
    if (held?.state === "done") return { ok: true };
    throw new Error("the same send is still being taken");
  }
  let said: T | undefined;
  try {
    said = await act();
    return said;
  } finally {
    const state = said?.ok === true ? "done" : "free";
    await records.change<Held>("chat-sent", key,
      () => ({ state, at: now() }));
  }
}
