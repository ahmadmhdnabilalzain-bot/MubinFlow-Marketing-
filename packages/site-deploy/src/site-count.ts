// The site"s own count of the signed plan"s events: a number per event
// per day. No cookie, no visitor identifier, no address: what is kept is
// the count and, for one day, the ids of sends already counted.

export type CountStore = {
  /** True the first time this id is seen on this day. */
  claim(day: string, id: string): boolean | Promise<boolean>;
  bump(key: string): void | Promise<void>;
};
export type Events = Record<string, readonly string[]>;
export type Values = Record<string, readonly string[]>;
export type Send = { event: string; params?: Record<string, string>;
  sendId?: string; spam?: boolean; test?: boolean };
export type Counted = { counted: true }
  | { counted: false; why: "refused" | "spam" | "double" };
type Plan = { body?: { events?: { list?:
  { event: string; parameters: string[] }[] } } };

const UAE_OFFSET_MS = 4 * 60 * 60 * 1000;

/** { event: [parameter names] } of the signed measurement plan. */
export function eventsOf(plan: Plan): Events {
  const list = plan?.body?.events?.list ?? [];
  if (!list.length) throw new Error("measurement-plan: no events");
  return Object.fromEntries(list.map((e) => [e.event, e.parameters]));
}

const dayOf = (ms: number) => new Date(ms + UAE_OFFSET_MS).toISOString()
  .slice(0, 10);

/** Exactly the plan"s parameters, each with a value the site knows. */
function accepted(events: Events, values: Values,
  { event, params = {} }: Send): boolean {
  if (!Object.hasOwn(events, event)) return false;
  const want = events[event] as readonly string[];
  return Object.keys(params).length === want.length
    && want.every((k) => values[k]?.includes(params[k] as string)
      === true);
}

/** `values`: { parameter: [allowed] }. Returns count(send). */
export function createCounter({ events, values, store, now = Date.now }:
{ events: Events; values: Values; store: CountStore; now?: () => number }) {
  return async function count(send: Send): Promise<Counted> {
    if (!accepted(events, values, send)) {
      return { counted: false, why: "refused" };
    }
    if (send.spam) return { counted: false, why: "spam" };
    const day = dayOf(now());
    if (send.sendId && !await store.claim(day, String(send.sendId))) {
      return { counted: false, why: "double" };
    }
    const parts = (events[send.event] as readonly string[])
      .map((k) => `${k}=${send.params?.[k]}`);
    await store.bump([send.test ? `TEST ${day}` : day, send.event,
      ...parts].join("|"));
    return { counted: true };
  };
}

/** A store for tests and for a server that keeps its own file. */
export function memoryStore() {
  const counts: Record<string, number> = {};
  let seen = { day: "", ids: new Set<string>() };
  return {
    claim(day: string, id: string) {
      if (seen.day !== day) seen = { day, ids: new Set() };
      if (seen.ids.has(id)) return false;
      seen.ids.add(id);
      return true;
    },
    bump(key: string) { counts[key] = (counts[key] ?? 0) + 1; },
    totals: () => ({ ...counts }),
  };
}
