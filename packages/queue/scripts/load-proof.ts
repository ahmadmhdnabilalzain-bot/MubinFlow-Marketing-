// The load proof: a simulated day, scripted agents, no model. Usage:
//   pnpm --filter @payroll/marketing-queue proof [tier] [workers]
//     [slots] [existing] [fresh] [killHours]
// Prints one JSON report. It uses an in-process PostgreSQL.
import { PGlite } from "@electric-sql/pglite";
import { pgliteRunner } from "@payroll/marketing-host-pg";
import { migrateQueue } from "../src";
import { report, simulateDay } from "../src/sim";

const [tier = "build", w = "6", sl = "6", ex = "200", fr = "50", kill] =
  process.argv.slice(2);
const db = pgliteRunner(await PGlite.create() as never);
await migrateQueue(db, () => new Date().toISOString());
const t = Date.now();
const run = await simulateDay({ db, seed: 20261207, tier,
  existing: Number(ex), fresh: Number(fr), workers: Number(w),
  slots: Number(sl), ...(kill ? { killAt: Number(kill) * 3_600_000 } : {}) });
const out = { tier, existing: Number(ex), fresh: Number(fr),
  ...report(run, Number(w), Number(sl)),
  depthByHour: Array.from({ length: 24 }, (_, h) => {
    const xs = run.samples.filter((s) => (s.at - run.t0) / 3_600_000 >= h
      && (s.at - run.t0) / 3_600_000 < h + 1);
    return { h, readyMax: Math.max(0, ...xs.map((s) => s.ready)),
      delayedMax: Math.max(0, ...xs.map((s) => s.delayed)) };
  }), realSeconds: (Date.now() - t) / 1000 };
console.log(JSON.stringify(out));
await db.close();
