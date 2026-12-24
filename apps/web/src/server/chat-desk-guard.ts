// A turn that was stopped (hung, or overtaken by new words) may still
// be running; whatever it tries to write after that is refused, so two
// answers never pass each other (LEDGER 5bz).
const WRITES = new Set<PropertyKey>(["create", "replace",
  "transaction", "put"]);
const STOPPED = { ok: false, code: "stopped",
  message: "this turn was stopped" } as const;

export function guardedStore<T extends object>(store: T,
  wanted: () => boolean): T {
  return new Proxy(store, { get(target, key) {
    const v: unknown = Reflect.get(target, key);
    if (typeof v !== "function") return v;
    if (!WRITES.has(key)) return v.bind(target);
    return (...args: unknown[]) => wanted()
      ? Reflect.apply(v, target, args) : Promise.resolve(STOPPED);
  } });
}

/** The host kit whose records, files and notices refuse a stopped
 * turn: nothing it made is published. */
export function guardedKit<K extends { ports: { store: object;
  files: object; notify: object } }>(kit: K, wanted: () => boolean): K {
  const ports = { ...kit.ports,
    store: guardedStore(kit.ports.store, wanted),
    files: guardedStore(kit.ports.files, wanted),
    notify: guardedStore(kit.ports.notify, wanted) };
  return Object.assign(Object.create(kit) as K, { ports });
}
