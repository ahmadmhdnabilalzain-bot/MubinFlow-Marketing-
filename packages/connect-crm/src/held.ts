// Flagged leads are held here and listed for the client. A held lead
// is kept whole so the client can release it or confirm it is fake; it
// is never dropped. The default forgets on restart: a host gives a
// durable one.
import type { ScreenInput, Verdict } from "./screen";

export type HeldLead = {
  id: string; client: string; lead: ScreenInput; verdict: Verdict;
  /** The whole write a held `writeLead` was sent, so a release can
   * write it; absent for a lead that was only screened. */
  write?: unknown;
};

export interface HeldStore {
  add(h: HeldLead): Promise<void>;
  list(client: string): Promise<HeldLead[]>;
  /** Removes and returns a held lead, once the client has decided. */
  take(client: string, id: string): Promise<HeldLead | undefined>;
}

export function memoryHeld(): HeldStore {
  const m = new Map<string, HeldLead>();
  const key = (c: string, id: string) => `${c}\n${id}`;
  return {
    add: async (h) => { m.set(key(h.client, h.id), h); },
    list: async (c) => [...m.values()].filter((h) => h.client === c),
    take: async (c, id) => {
      const h = m.get(key(c, id)); m.delete(key(c, id)); return h;
    },
  };
}
