// Live scenario U06 (LEDGER 4kg): the running app on a made-up client's
// run folder; every client screen, in both languages, read as the
// client reads it, and scanned for how-made words. Run from apps/web:
//   npx tsx ../../lab/gaps/U06/live-screens.ts
import { spawnSync } from "node:child_process";
import path from "node:path";
import {
  chromium, makeRun, signInAs, startApp,
} from "../../../apps/web/tests/e2e/kit";
import {
  marketingClientWordIn,
} from "../../../packages/marketing/src/marketing/services/toolhost-prices";

const WEB = path.resolve("../../apps/web");
const PIECE = "00000000-0000-4000-8000-000000b00001";
const folder = makeRun();
for (const s of ["add-pieces", "add-figures"]) {
  const r = spawnSync("npx", ["tsx", `scripts/${s}.ts`, folder],
    { cwd: WEB, encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr || r.stdout);
}
// a quotation for the test client: the agency's recommendation, as the
// fixtures hold it, put in the client's store
{
  const { openPilot } = await import("../../../packages/pilot/src/index");
  const kit = await import("../../../packages/pilot/tests/kit");
  const { loadFixture } = await import(
    "../../../packages/contract/tests/marketing-fixture");
  const o = await openPilot({ folder, root: kit.ROOT,
    session: kit.scripted(), parallel: 2 });
  if (!o.ok) throw new Error(o.message);
  const f = loadFixture("agency-recommendation") as { envelope:
    Record<string, unknown>; body: unknown };
  const { signOff: _s, approval: _a, clientApproval: _c, release: _r,
    ...rest } = f.envelope as Record<string, unknown>;
  const w = await o.pilot.ports.store.create(kit.CLIENT, "document", {
    client: kit.CLIENT, body: f.body,
    envelope: { ...rest, client: kit.CLIENT, version: 1,
      author: "account-manager", reviews: [], builtFrom: [],
      status: "draft" } } as never);
  console.log("quotation stored:", w.ok ? "yes" : w.message);
  await o.pilot.close();
}
const app = await startApp(folder, 3166);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390,
  height: 844 } });
const p = await ctx.newPage();
await signInAs(p, app.url, "owner");
const routes = ["/client", "/client/waiting", "/client/questions",
  ...["business", "files", "platforms", "content", "budgets", "people"]
    .map((s) => `/client/setup?step=${s}`), "/client/plan",
  "/client/orders", "/client/figures", `/client/piece/${PIECE}`];
let bad = 0;
for (const lang of ["en", "ar"]) {
  for (const r of routes) {
    const sep = r.includes("?") ? "&" : "?";
    const res = await p.goto(`${app.url}${r}${sep}lang=${lang}`);
    const text = (await p.locator("body").innerText()).replace(/\s+/g, " ");
    if (text.length < 40) console.log("  short:", p.url(), text);
    const hit = marketingClientWordIn(text);
    if (hit) bad++;
    console.log(`${res?.status()} ${lang} ${r} chars=${text.length} `
      + `how-made-word=${hit ?? "none"}`);
    if ((r === "/client/plan" || r === "/client/waiting") && lang === "en") {
      console.log(`  ${r}:`, text.slice(0, 900));
    }
  }
}
console.log(`screens with a how-made word: ${bad}`);
await browser.close(); app.stop();
process.exit(bad === 0 ? 0 : 1);
