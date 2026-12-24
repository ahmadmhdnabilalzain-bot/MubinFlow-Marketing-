// What a form has sent and the server has not yet taken, files and all:
// held on the device until it has (LEDGER 5bz).
export type Kept = { id: string; fields: [string, string | File][] };
export type Box = { all(): Promise<Kept[]>; put(x: Kept): Promise<void>;
  remove(id: string): Promise<void> };
type Send = (x: Kept) =>
  Promise<{ ok: boolean; code?: string | undefined }>;
export type Drained = { lost: boolean; sent: number; refused: string[] };

/** Sends what waits, oldest first; stops where the line is lost. */
export async function drain(box: Box, send: Send): Promise<Drained> {
  const out: Drained = { lost: false, sent: 0, refused: [] };
  for (const x of await box.all()) {
    let r;
    try { r = await send(x); } catch (e) {
      console.warn("not sent yet", e);
      return { ...out, lost: true };
    }
    if (r.ok) out.sent += 1;
    else out.refused.push(r.code ?? "other");
    await box.remove(x.id);
  }
  return out;
}
