// A bare `vitest` run from the root reads the journey settings (the
// 30 s floor of a journey's timeout, no agent worktree collected), so
// a journey never falls back to the 5 s default.
export { default } from "./vitest.journeys.config";
