// Launch load (LEDGER 4wo): 1, 2 and 3 package 2 clients paying the same
// day on one app server (16 places), the worst case with 16 cinematic
// reels each, and 5 and 10 as "what breaks next"; plus the pod's disk
// for one month. Real queue, fakes for vendors. Free.
//   node --import tsx tools/launch-run.mjs
import { inputsFor } from "./load-run.mjs";
import { monthHours } from "./lib/capacity-orders.mjs";
import { runReal } from "./lib/load-engine.mjs";
import { diskPerMonth, MB } from "./lib/capacity-disk.mjs";

const H = 3_600_000;
const WORST = { static: 6, carousel: 8, motion: 0, cinematic: 16 };

const orders = (n) => Array.from({ length: n }, (_, i) => ({ id: `s${i}`,
  client: `s${i}`, kind: "social", pkg: 2, paidAtMs: i * 5 * 60_000 }));

async function run(n, mix) {
  const { inp, policy } = inputsFor("fixed");
  if (mix) inp.mix = { ...inp.mix, 2: mix };
  const o = orders(n), sim = await runReal(o, inp, policy);
  const m = monthHours(sim, o);
  const bad = sim.ended.filter((e) => e.state !== "done").length;
  return `${n} package 2 client(s), ${mix ? "16 cinematic" : "default 8+8 "
  }: month p50 ${m.p50.toFixed(1)} h, max ${m.max.toFixed(1)} h `
    + `(${bad ? "NOT CLEAN" : "all units done"})`;
}

for (const n of [1, 2, 3]) {
  console.log(await run(n)); console.log(await run(n, WORST));
}
console.log("what breaks next (default mix):");
for (const n of [5, 10]) console.log(await run(n));
const d = diskPerMonth();
console.log(`pod disk, one package 2 month kept as made: ${(d.keptMb
  / 1024).toFixed(1)} GB; peak while making ${(d.peakMb / 1024)
  .toFixed(1)} GB; worst mix ${(d.worstPeakMb / 1024).toFixed(1)} GB`);
console.log(`months that fit in 60 GB (peak): ${Math.floor(61_440 /
  d.peakMb)}; kept as made: ${Math.floor(61_440 / d.keptMb)}; with only `
  + `finals kept: ${Math.floor(61_440 / d.finalMb)} (${(d.finalMb / MB)
    .toFixed(0)} MB each)`);
