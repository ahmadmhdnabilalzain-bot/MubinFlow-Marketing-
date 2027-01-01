// A store whose chat cannot be read, for the strict stop at each site.
export function chatDown<S extends object>(store: S): S {
  const list = (store as { list: (...a: unknown[]) => unknown }).list
    .bind(store);
  return { ...store, list: async (...a: unknown[]) => a[1] === "intake-chat"
    ? { ok: false, message: "down" } : list(...a) };
}
