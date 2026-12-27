// A death at any file write of the tick that settles a held round: the
// next ticks finish it, the old site stands and the line is told.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { changeWorld, CHANGE_CLIENT } from "./change-kit";
import { stand } from "./change-stand";

const OPS = ["renameSync", "writeFileSync", "rmSync", "cpSync"] as const;
type Fs = Record<string, (...a: unknown[]) => unknown>;

/** From the nth write under `dir` on, every one fails until revived. */
function mortal(dir: string, die: number, once: boolean) {
  const io = fs as never as Fs;
  const real = Object.fromEntries(OPS.map((k) => [k, io[k]!]));
  const at = { n: 0, dead: false, revive: () => Object.assign(io, real) };
  for (const k of OPS) {
    io[k] = (...a) => {
      const to = String(k === "renameSync" || k === "cpSync" ? a[1] : a[0]);
      if (to.startsWith(dir) && !to.includes(".lock")) {
        const hit = (at.n += 1) === die;
        if (once && hit) throw new Error("one write failed");
        if (hit) at.dead = true;
        if (at.dead) throw new Error("the process died");
      }
      return real[k]!(...a);
    };
  }
  return at;
}

async function run(die: number, once = false) {
  const s = stand();
  s.say.judge = "refuse";
  const w = await changeWorld(s.makers, s.flow);
  await w.ask("Make the headline larger.");
  await w.tick();
  const dir = path.dirname(w.file);
  const l = await w.s.list(CHANGE_CLIENT, "alarm", (a) => !a.closedAt
    && a.subject.includes("build-review/1"));
  if (!l.ok) throw new Error("unread");
  await marketingAnswerAlarm(w.s, CHANGE_CLIENT, "talk-held",
    l.records[0]!.record.subject, w.h.time.iso(), "account-manager",
    { kind: "action", words: "Agreed.", settled: true });
  const at = mortal(dir, die, once);
  await w.tick().catch(() => undefined);
  const writes = at.n;
  at.revive();
  for (let i = 0; i < 8; i += 1) await w.tick();
  const page = path.join(dir, "site", "index.html");
  const told = await w.h.db.query("select value from host_kv where area = "
    + "'svc/client-message' and key like '%/settled/%'");
  return { writes, got: [die, (await w.rounds())[0]!.done,
    fs.existsSync(page) && fs.readFileSync(page, "utf8")
      .includes("Fresh bread."), told.rows.length].join(" ") };
}

describe("a settled round, killed", () => {
  it.each([["dies", false], ["has one write fail", true]] as const)(
    "is finished, restored and told, wherever it %s", async (_n, once) => {
    const { writes } = await run(0);
    expect(writes).toBeGreaterThan(5);
    const bad: string[] = [];
    for (let die = 1; die <= writes; die += 1) {
      const { got } = await run(die, once);
      if (got !== `${die} true true 1`) bad.push(got);
    }
    expect(bad).toEqual([]);
  }, 900_000);
});
