// What the client has saved in the intake. Only "nothing kept yet"
// reads as empty: any other failed read is refused, so that no page
// shows saved words as missing and no save writes over them.
import type { HostKit } from "../kit";

export async function heldIntake(k: HostKit, client: string) {
  const g = await k.ports.store.get(client, "intake", client);
  if (g.ok) return { ok: true as const, record: g.record };
  return g.code === "not-found"
    ? { ok: true as const, record: null }
    : { ok: false as const, message: g.message };
}
