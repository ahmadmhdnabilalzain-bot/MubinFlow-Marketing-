// A live run of the owner's dashboard over the demo store (made up,
// fictional): starts the application, signs the owner in by the
// e-mail code, reads every view, makes the reports, then runs the
// app judge on every /owner route (phone and desktop, English and
// Arabic) and keeps its pictures. Usage:
//   tsx scripts/owner-live-run.ts <screens-folder> <report-folder>
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium, makeRun, startApp } from "../tests/e2e/kit";
import { demoStore } from "../tests/owner-demo-store";

const [a, b] = process.argv.slice(2);
const shots = a && path.resolve(a), reports = b && path.resolve(b);
if (!shots || !reports) throw new Error("Usage: owner-live-run <shots> <rep>");
const PORT = 3182, OWNER = "boss@example.test";
const ROOT = path.resolve(import.meta.dirname, "../../..");
const folder = makeRun();
const store = path.join(folder, "owner-demo-store.json");
writeFileSync(store, JSON.stringify(demoStore()));
const first = demoStore().records["harbour-loaf"]!["signup-order"]![0] as
  { id: string };
const ROUTES = ["/owner", "/owner/clients", "/owner/clients/harbour-loaf",
  "/owner/orders", `/owner/orders/${first.id}`, "/owner/health",
  "/owner/costs", "/owner/support", "/owner/quality", "/owner/standing",
  "/owner/agents", "/owner/rules", "/owner/reports?subject=costs"];
const say = (s: string) => console.log(s);

const app = await startApp(folder, PORT, { MARKETING_AUTH: "scripted",
  MARKETING_CONNECT: "scripted", MARKETING_SIGNUP: "scripted",
  MARKETING_HEALTH: "scripted-day", MARKETING_OWNER_EMAILS: OWNER,
  MARKETING_OWNER_FIXTURE: store,
  MARKETING_OWNER_JOBS: path.join(folder, "owner-jobs.json"),
  APP_ORIGIN: `http://localhost:${PORT}` });
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1440,
    height: 900 } });
  ctx.setDefaultTimeout(90_000);
  const p = await ctx.newPage();
  const stranger = await fetch(`${app.url}/owner`);
  say(`stranger: GET /owner -> ${stranger.status}`);
  await p.goto(`${app.url}/sign-in`);
  await p.fill("#email", OWNER);
  await p.click("form:has(#email) button");
  await p.waitForSelector("[data-testid=code-sent]");
  const note = await p.locator("[data-testid=scripted-code]").innerText();
  await p.fill("#code", /\d{6}/.exec(note)![0]);
  await p.click("form:has(#code) button");
  await p.waitForLoadState("networkidle");
  say(`owner signed in: ${p.url()}`);
  for (const r of ROUTES) {
    for (const lang of ["en", "ar"]) {
      const sep = r.includes("?") ? "&" : "?";
      const res = await p.goto(`${app.url}${r}${sep}lang=${lang}`);
      const rows = await p.locator("tbody tr").count();
      const kpis = await p.locator("[data-kpi]").count();
      const text = await p.locator("body").innerText();
      say(`${lang} ${r}: ${res?.status()} dir=${await p.locator("html")
        .getAttribute("dir")} kpis=${kpis} rows=${rows} `
        + `vat=${/\bVAT\b|ضريبة القيمة المضافة/i.test(text)}`);
    }
  }
  const cookies = await ctx.cookies();
  mkdirSync(reports, { recursive: true });
  for (const [fmt, lang] of [["pdf", "en"], ["pdf", "ar"], ["xlsx", "en"],
    ["csv", "en"]] as const) {
    const r = await ctx.request.get(`${app.url}/owner/reports/file?`
      + `subject=costs&lang=${lang}&format=${fmt}`);
    const body = await r.body();
    writeFileSync(path.join(reports, `costs-${lang}.${fmt}`), body);
    say(`report costs ${lang} ${fmt}: ${r.status()} ${body.length} bytes`);
  }
  const args = ["tools/app-judge.mjs", "--base", app.url, "--routes",
    ROUTES.join(","), "--out", shots];
  // the judge sets the language itself: leave the locale cookie out
  const keep = cookies.filter((x: { name: string }) =>
    x.name !== "mf_locale");
  for (const c of keep) {
    args.push("--cookie", `${c.name}=${c.value}`);
  }
  say(`app-judge on ${ROUTES.length} routes, phone and desktop, en and ar`);
  const j = spawnSync("node", args, { cwd: ROOT, encoding: "utf8",
    maxBuffer: 1 << 26 });
  say(j.stdout.trim());
  // the judge's json has long lines; its report.md is kept
  rmSync(path.join(shots, "report.json"), { force: true });
  say(`app-judge exit ${j.status}`);
  if (j.status !== 0) process.exitCode = 1;
} finally { await browser.close(); app.stop(); }
