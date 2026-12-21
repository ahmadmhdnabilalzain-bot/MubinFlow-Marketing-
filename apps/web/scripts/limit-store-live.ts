// Live proof (LEDGER 4kg): two separate processes on one real Postgres
// count sign-in tries in one place. Uses a throwaway database.
//   DATABASE_URL=<throwaway> npx tsx scripts/limit-store-live.ts
import { spawnSync } from "node:child_process";
import { connectPg, migrate } from "@payroll/marketing-host-pg";
import { fileURLToPath } from "node:url";
import { pgStore } from "../src/server/limit-store";

const URL_ = process.env["DATABASE_URL"] ?? "";
const HOST_SQL = fileURLToPath(
  new URL("../../../packages/host-prod/sql/", import.meta.url));
const KEY = "code:live@example.test";

async function child(n: number) {
  const store = pgStore(await connectPg(URL_, { max: 2 }));
  const out: number[] = [];
  for (let i = 0; i < n; i++) out.push(await store.hit(KEY, 5, 60_000));
  console.log(JSON.stringify(out));
  process.exit(0);
}

async function main() {
  const db = await connectPg(URL_, { max: 2 });
  const at = () => new Date().toISOString();
  console.log("migrated", [...await migrate(db, at),
    ...await migrate(db, at, HOST_SQL)].join(" "));
  await pgStore(db).clear();
  const run = () => {
    const r = spawnSync("npx", ["tsx", "scripts/limit-store-live.ts", "3"],
      { encoding: "utf8" });
    if (r.status !== 0) throw new Error(r.stderr);
    return JSON.parse(r.stdout) as number[];
  };
  const a = run(), b = run();
  console.log("process A, 3 tries of 5 allowed:", JSON.stringify(a));
  console.log("process B, 3 more:", JSON.stringify(b));
  const ok = a.every((w) => w === 0) && b[0] === 0 && b[1] === 0
    && b[2]! > 0;
  console.log(ok ? "PASS the sixth try is held across processes"
    : "FAIL counts are not shared");
  process.exit(ok ? 0 : 1);
}

const n = Number(process.argv[2] ?? 0);
void (n ? child(n) : main());
