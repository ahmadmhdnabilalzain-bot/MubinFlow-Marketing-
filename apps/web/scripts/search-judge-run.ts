// A signed-in app-judge run over the search order's client pages, in
// English and Arabic, at phone and desktop size (LEDGER 4sy). Starts the
// app on a seeded run, signs in, hands the session cookie to
// tools/app-judge.mjs and prints its answer. Pictures stay outside the
// repository. Usage: tsx scripts/search-judge-run.ts [port] [routes]
import { spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium, makeRun, signInAs, startApp } from
  "../tests/e2e/kit";

const WEB = path.resolve(import.meta.dirname, "..");
const port = Number(process.argv[2] ?? 3152);
const run = makeRun();
const records = mkdtempSync(path.join(tmpdir(), "judge-records-"));
const s = spawnSync("npx", ["tsx", "scripts/add-search-order.ts", records,
  "demo-bakery", "S1"], { cwd: WEB, encoding: "utf8" });
if (s.status !== 0) throw new Error(s.stderr || s.stdout);
const app = await startApp(run, port, { MARKETING_SERVICE_FOLDER: records });
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await signInAs(page, app.url, "owner");
  const jar = await ctx.cookies();
  const args = ["tools/app-judge.mjs", "--base", app.url, "--routes",
    process.argv[3] ?? "/client/messages,/client/messages?piece=search/S1",
    "--out",
    mkdtempSync(path.join(tmpdir(), "judge-out-")),
    ...jar.flatMap((c: { name: string; value: string }) =>
      ["--cookie", `${c.name}=${c.value}`])];
  const r = spawnSync("node", args, { cwd: path.join(WEB, "../.."),
    encoding: "utf8", timeout: 900_000 });
  console.log(r.stdout + r.stderr);
  process.exitCode = r.status ?? 1;
} finally { await browser.close(); app.stop(); }
