// The parts of a change asked, for fixtures: `wrong` is the caller's.
export const change = (wrong: string) => ({ where: "the whole piece",
  wrong, becomes: "right against the brief", how: "rework that part",
  stays: "the rest" });
