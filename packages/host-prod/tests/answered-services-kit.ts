// One held step a service, on the production runner's own `jobs` pass:
// a person releases its row on the team's queue, and the pass goes on.
// `after` is how the maker behaves once, right after the release.
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { runnerSteps, runnerTick, type RunnerWiring } from "../src";
import { CLIENT, freshDb, hand, host } from "./kit";

export type After = "well" | "throws" | "fails" | "silent";
export const AFTER: After[] = ["well", "throws", "fails", "silent"];
export const WHY = "A seat gave no confirmation.";

/** The stand-in maker: held until released, then once as `after` says. */
export function maker(after: After, order: string, matter: string) {
  const seen = { released: 0, tried: 0, made: 0 };
  /** Held; a seat silent again is asked on its clock. */
  const held = (again = false) => ({ ok: false as const,
    code: "held" as const, message: WHY, held: [{ order, matter, why: WHY,
      to: "account-manager",
      at: again ? "2026-12-07T10:00:00.000Z" : "2026-12-07T09:00:00.000Z",
      ...(again ? { clock: true } : {}) }] });
  const release = async () => { seen.released += 1; };
  /** `made` for a good run; else what the port answers or throws. */
  const run = <T>(made: () => T) => {
    if (!seen.released) return held();
    seen.tried += 1;
    if (seen.tried === 1 && after === "throws") {
      throw new Error("the maker threw");
    }
    if (seen.tried === 1 && after === "fails") {
      return { ok: false as const, message: "the maker failed" };
    }
    if (after === "silent" && seen.released < 2) return held(true);
    seen.made += 1;
    return made();
  };
  return { seen, release, run };
}

export type Wired = (h: Awaited<ReturnType<typeof host>>) =>
  Promise<{ wiring: RunnerWiring; seen: { released: number; tried: number;
    made: number } }>;

/** Runs a service from its hold, through the release, until it is made or
 * `passes` passes of ten minutes have gone. */
export async function walk(wired: Wired, passes = 30) {
  const clock = hand();
  const h = await host(await freshDb(), { now: clock });
  await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: false, createdAt: h.time.iso() });
  const { wiring, seen } = await wired(h);
  const tick = async () => {
    clock.add(10 * 60_000);
    await runnerTick(h, runnerSteps(h, { ...wiring, env: {} }, "w")
      .filter((x) => x.id === "jobs"), "w");
  };
  const open = async () => {
    const got = await h.ports.store.list(CLIENT, "alarm",
      (a) => a.kind === "talk-held" && !a.closedAt);
    if (!got.ok) throw new Error("unread");
    return got.records.map((x) => x.record);
  };
  await tick();
  const rows = await open();
  if (rows.length !== 1) {
    return { first: rows.length, passes: 0, seen, open: rows.length };
  }
  const said = await marketingAnswerAlarm(h.ports.store, CLIENT,
    "talk-held", rows[0]!.subject, h.time.iso(), "account-manager",
    { kind: "action", words: "Make it again.", goOn: true });
  if (!said.ok) throw new Error("the answer was not taken");
  let n = 0;
  while (!seen.made && n < passes) { await tick(); n += 1; }
  await tick();
  return { first: 1, passes: n, seen, open: (await open()).length };
}
