// A fixed-size pool of picture slots. The trail never makes more than
// `cap` elements however long the pointer travels: when every slot is
// busy the oldest one is taken over, so memory and layout stay flat.
export interface Pool<T> {
  readonly cap: number;
  /** The next slot: a fresh one while under the cap, else the oldest. */
  take: () => T;
  /** How many slots were ever made (never above `cap`). */
  made: () => number;
  all: () => readonly T[];
}

export function makePool<T>(cap: number, make: () => T): Pool<T> {
  const n = Math.max(1, Math.floor(cap));
  const slots: T[] = [];
  let next = 0;
  return {
    cap: n,
    take() {
      if (slots.length < n) {
        const s = make();
        slots.push(s);
        return s;
      }
      const s = slots[next % n]!;
      next++;
      return s;
    },
    made: () => slots.length,
    all: () => slots,
  };
}
