// The parts of a change asked, for fixtures: `wrong` is the caller's.
export const change = (wrong: string) => ({ where: "the whole piece",
  wrong, becomes: "right against the brief", how: "rework that part",
  stays: "the rest" });
/** Open items of a return, each with its change. */
export const changed = <T extends { item: string }>(items: T[]) =>
  items.map((o) => ({ ...o, change: change(o.item) }));
