// The signed-in client pages, judged (LEDGER 4sd-4sh, 4kg): a made-up
// bakery's world on a throwaway folder, the app started on a port, a
// development client seat signed in, and tools/app-judge.mjs run on each
// page with that session's cookie. Nothing is committed, nothing real is
// touched; the seat exists only in this run's folder.
//   npx tsx scripts/w-c9-signed-in.ts <out-folder>
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { chromium, signInAs, startApp } from "../tests/e2e/kit";
import { CLIENT, jobWorld } from "../tests/job-world";
import { payByEvent } from "../tests/pay-by-event";
import { seedBrief } from "../tests/brief-seed";
import { seedConceptDoc, seedPreviews } from "../tests/concept-seed";

const out = path.resolve(process.argv[2] ?? "judge-signed-in");
mkdirSync(out, { recursive: true });
const w = await jobWorld();
await seedPreviews(w.kit, w.job);
await seedConceptDoc(w.kit, w.job);
await seedBrief(w.kit, w.orderId);
await payByEvent(w.w, CLIENT, w.orderId);
const folder = process.env["MARKETING_RUN_FOLDER"] as string;
await w.kit.close();
const app = await startApp(folder, 3142, { MARKETING_SIGNUP: "scripted" });
const browser = await (chromium.launch as (o: object) =>
  ReturnType<typeof chromium.launch>)({ args: ["--no-sandbox",
  "--disable-dev-shm-usage", "--disable-gpu"] });
const ctx = await browser.newContext();
const page = await ctx.newPage();
await signInAs(page, app.url, "owner");
const jar = await ctx.cookies();
await browser.close();
type Ck = { name: string; value: string };
const cookies = jar.flatMap((c: Ck) => ["--cookie",
  `${c.name}=${c.value}`]);
const routes = ["/client", "/client/chat", "/client/brief",
  `/client/job/${w.job}`, `/client/job/${w.job}/concepts`,
  "/client/orders", "/client/account", "/client/questions",
  "/client/waiting", "/client/plan"];
const r = spawnSync("node", ["../../tools/app-judge.mjs", "--base",
  app.url, "--routes", routes.join(","), "--out", out, "--sizes",
  "phone,desktop", ...cookies], { stdio: "inherit" });
app.stop();
process.exit(r.status ?? 1);
