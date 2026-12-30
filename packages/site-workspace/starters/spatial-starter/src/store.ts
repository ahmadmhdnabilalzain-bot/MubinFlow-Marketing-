// A tiny external store. Hot values (scroll, pointer) are read inside
// useFrame with get(); React only re-renders for slow state (quality).
import { useSyncExternalStore } from 'react';

export interface Store<T> {
  get: () => T;
  set: (patch: Partial<T>) => void;
  subscribe: (fn: () => void) => () => void;
}

export function createStore<T extends object>(initial: T): Store<T> {
  let state = initial;
  const subs = new Set<() => void>();
  return {
    get: () => state,
    set(patch) {
      state = { ...state, ...patch };
      subs.forEach((fn) => fn());
    },
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
  };
}

/** React binding: re-renders only when the selected slice changes. */
export function useStore<T extends object, S>(
  store: Store<T>,
  select: (s: T) => S,
): S {
  return useSyncExternalStore(store.subscribe, () => select(store.get()));
}
