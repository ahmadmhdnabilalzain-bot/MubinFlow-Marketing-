// The device's own store for one form's unsent sends. IndexedDB, since
// it holds files; a browser that refuses it keeps them while open.
import type { Box, Kept } from "./kept-send";

type Row = Kept & { form: string; at: number };
const STORE = "out";
const memory = new Map<string, Row>();

const done = <T>(r: IDBRequest<T>) => new Promise<T>((ok, no) => {
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});

async function run<T>(mode: IDBTransactionMode,
  act: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const open = indexedDB.open("mf-kept", 1);
  open.onupgradeneeded = () => {
    open.result.createObjectStore(STORE, { keyPath: "id" });
  };
  const db = await done(open);
  try {
    return await done(act(db.transaction(STORE, mode).objectStore(STORE)));
  } finally { db.close(); }
}

export function deviceBox(form: string): Box {
  const mine = (rows: Row[]) => rows.filter((r) => r.form === form)
    .sort((a, b) => a.at - b.at);
  return {
    async all() {
      try {
        const kept = await run<Row[]>("readonly", (s) => s.getAll());
        return mine([...kept, ...memory.values()]);
      } catch (e) {
        console.warn(e);
        return mine([...memory.values()]);
      }
    },
    async put(x) {
      const row = { ...x, form, at: Date.now() };
      try { await run("readwrite", (s) => s.put(row)); }
      catch (e) { console.warn(e); memory.set(x.id, row); }
    },
    async remove(id) {
      memory.delete(id);
      try { await run("readwrite", (s) => s.delete(id)); }
      catch (e) { console.warn(e); }
    },
  };
}
