// Live run for LEDGER 4np (4kg): the assisted sign-in, with the real
// tool (the runner, the vault, the real Playwright browser) and a
// made-up client, against a LOCAL MOCK of GoDaddy's and Cloudflare's
// DNS pages. No real account, no real provider page. Command, from
// packages/domain-connect:
//   node --import tsx ../../lab/claude/w-assisted-connect/live-run.ts <out>
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import {
  marketingBrowserPage, marketingConnectAssisted, marketingKeepLogin,
  marketingLeaks, marketingOpenLogin, marketingPageAllowed,
  type ConnectDeps,
} from "../../../packages/domain-connect/src/index";
import {
  C, D, PASS, RECS, USER, world,
} from "../../../packages/domain-connect/tests/assisted-kit";
import { startMock } from "../../../packages/domain-connect/tests/mock-provider";

const out = path.resolve(process.argv[2] ?? "live-out");
const web = createRequire(path.resolve("../../apps/web/package.json"));
const { createCanvas, loadImage } = web("@napi-rs/canvas");
const own = createRequire(path.resolve("package.json"));
const { chromium } = own("playwright-core") as
  typeof import("playwright-core");
const lines: string[] = [];
const say = (s: string) => { lines.push(s); console.log(s); };

async function maskedPixels(file: string): Promise<number> {
  const img = await loadImage(file);
  const c = createCanvas(img.width, img.height);
  const g = c.getContext("2d"); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, img.width, img.height).data;
  let n = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i] === 85 && d[i + 1] === 85 && d[i + 2] === 85) n++;
  }
  return n;
}

async function one(provider: "godaddy" | "cloudflare") {
  say(`\n## ${provider} (local mock)`);
  const browser = await chromium.launch({ args: ["--no-sandbox"] });
  const mock = await startMock({ provider, domain: D, user: USER,
    pass: PASS });
  const w = await world();
  const keep = await marketingKeepLogin(w.deps(), { client: C, job: w.job,
    domain: D, provider, user: USER, pass: PASS });
  if (!keep.ok) throw new Error(keep.message);
  say(`login kept until ${keep.grant.expiresAt} (24 hours), grant method`
    + ` ${keep.grant.method}`);
  const dir = path.join(out, provider); mkdirSync(dir, { recursive: true });
  const files: string[] = []; const tickets: string[] = [];
  const deps: ConnectDeps = { ...w.deps(), browser: async () => {
    const page = await (await browser.newContext()).newPage();
    return marketingBrowserPage(page, (u) =>
      marketingPageAllowed(provider, u, mock.host));
  }, startUrl: () => provider === "godaddy" ? `${mock.origin}/`
    : `${mock.origin}/login`, mockHost: mock.host,
  askCode: async () => null,
  keepShot: async (n, b) => {
    const f = path.join(dir, `${String(n).padStart(3, "0")}.png`);
    writeFileSync(f, b); files.push(f); return f; },
  openTicket: async (r) => { tickets.push(r); },
  http: async () => ({ status: 200, headers: {}, body: new Uint8Array() }),
  lookup: { ns: async () => [], txt: async () => [],
    a: async () => ["192.0.2.10"], cname: async () => [] },
  records: RECS, pointsAt: { type: "A", content: "192.0.2.10" } };
  const r = await marketingConnectAssisted(deps, C, w.job, D, provider);
  if (!r.ok) throw new Error(r.message);
  say(`steps logged: ${r.report.steps}; records added: `
    + `${r.report.recordsAdded}; live check passed: ${r.report.passed}`);
  say(`mock now lists: ${JSON.stringify(mock.rows())}`);
  say(`pages the browser asked for: ${mock.hits.join(" ")}`);
  const filled = r.report.log.find((l) => l.did.startsWith("fill Name"));
  if (!filled) throw new Error("no filled-form picture");
  say(`picture taken with the form filled (${path.basename(filled.shot)}`
    + `): masked pixels ${await maskedPixels(filled.shot)}`);
  const all = JSON.stringify([r.report, tickets]);
  say(`password or username in the report or tickets: `
    + `${marketingLeaks(all, [PASS, USER])}`);
  const open = await marketingOpenLogin(w.deps(), C, w.job);
  say(`login after the live check passed: ${open.ok ? "STILL THERE"
    : open.code}`);
  say(`advice to the client: ${r.report.advice}`);
  await mock.close(); await browser.close();
}

await one("godaddy");
await one("cloudflare");
writeFileSync(path.join(out, "live-run.txt"), lines.join("\n") + "\n");
