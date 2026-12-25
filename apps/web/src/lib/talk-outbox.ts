// The words a client has sent and the server has not yet taken: held on
// the device until it has, so a lost connection or a reload loses
// nothing (LEDGER 5bz). The same id again is kept once by the server.
export type Out = { id: string; text: string };
type Device = Pick<Storage, "getItem" | "setItem" | "removeItem">;
type Send = (id: string, text: string) =>
  Promise<{ ok: boolean; code?: string | undefined }>;
export type Flushed = { lost: boolean;
  refused: (Out & { code?: string | undefined })[] };

const keyOf = (talk: string) => `mf-out:${talk}`;

export function queued(d: Device, talk: string): Out[] {
  const raw = d.getItem(keyOf(talk));
  return raw ? JSON.parse(raw) as Out[] : [];
}

function write(d: Device, talk: string, all: Out[]) {
  if (all.length > 0) d.setItem(keyOf(talk), JSON.stringify(all));
  else d.removeItem(keyOf(talk));
}

export const queue = (d: Device, talk: string, o: Out) =>
  write(d, talk, [...queued(d, talk), o]);

/** Sends what waits, oldest first; stops where the line is lost. */
export async function flush(d: Device, talk: string,
  send: Send): Promise<Flushed> {
  const refused: Flushed["refused"] = [];
  for (const o of queued(d, talk)) {
    let r;
    try { r = await send(o.id, o.text); } catch (e) {
      console.warn("not sent yet", e);
      return { lost: true, refused };
    }
    if (!r.ok) refused.push({ ...o, code: r.code });
    write(d, talk, queued(d, talk).filter((x) => x.id !== o.id));
  }
  return { lost: false, refused };
}
