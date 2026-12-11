// A blind bench for Higgsfield models:
//   node --import tsx scripts/bench.ts --jobs jobs.json \
//     --models id1,id2 --out ../outside-the-repo --ceiling 5 [--multiple 4]
// It prints the plan and its cost first. It makes files only when
// MARKETING_HIGGSFIELD_LIVE=1 and HIGGSFIELD_KEY (<id>:<secret>) are
// set, and stops above the ceiling (US dollars). The files go outside
// the repository under names that do not show the model.
import { createFirstShot } from "../src/first-shot";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fetchHttp } from "../src/http";
import {
  outsideRepo, planBench, planTotal, runBench, type BenchJob,
} from "../src/hf-bench";
import { judgePage, keyFile } from "../src/hf-bench-page";

const arg = (n: string) => {
  const i = process.argv.indexOf(`--${n}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const usd = (m: number) => `USD ${(m / 1e6).toFixed(4)}`;

async function main() {
  const jobsPath = arg("jobs"), out = arg("out");
  const models = (arg("models") ?? "").split(",").filter(Boolean);
  if (!jobsPath || !out || !models.length) throw new Error(
    "needs --jobs <file> --models <ids> --out <dir outside the repo>");
  if (!outsideRepo(resolve(import.meta.dirname, "../../.."), out)) {
    throw new Error("--out must be outside the repository");
  }
  const ceiling = Number(arg("ceiling") ?? "0") * 1e6;
  const ceilings = arg("multiple") ? { higgsfieldFromMultiple:
    Number(arg("multiple")) } : {};
  const jobs: BenchJob[] = JSON.parse(await readFile(jobsPath, "utf8"));
  const plan = planBench(jobs, models, ceilings);
  for (const r of plan) console.log(`${r.job} ${r.model} ${r.basis} ${
    usd(r.micros)}${r.note ? ` (${r.note})` : ""}`);
  console.log(`planned total ${usd(planTotal(plan))}; ceiling ${
    usd(ceiling)}`);
  if (planTotal(plan) > ceiling || process.env.MARKETING_HIGGSFIELD_LIVE
    !== "1") return console.log("nothing is made: over the ceiling, or "
    + "MARKETING_HIGGSFIELD_LIVE is not 1");
  const key = process.env.HIGGSFIELD_KEY ?? "";
  if (!key) throw new Error("HIGGSFIELD_KEY is not set");
  await mkdir(resolve(out, "blind"), { recursive: true });
  const r = await runBench(jobs, models, { firstShot: createFirstShot(), key,
    http: fetchHttp, ceilings,
    sleep: (ms) => new Promise((x) => setTimeout(x, ms)),
    timeoutMs: 900_000 }, ceiling, (t, e, b) =>
    writeFile(resolve(out, "blind", `${t}.${e}`), b));
  await writeFile(resolve(out, "index.html"), judgePage(r.made, jobs,
    Math.random));
  await writeFile(resolve(out, "key.json"), keyFile(r.made, r.spent));
  console.log(`made ${r.made.length}; spent ${usd(r.spent)}`);
  for (const s of r.stopped) console.log(`not made: ${s}`);
}
main().catch((e) => {
  console.error(String(e.message ?? e));
  process.exit(1);
});
