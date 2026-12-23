// Live run of the launch on a client's own cPanel: the app's access
// screen and backup card in Chromium, the real order port and launch
// step, the real form receiver and publish gate, a stand-in cPanel on
// this machine and a made-up bakery. Nothing real is called or mailed.
// Run:  node --import tsx scripts/wave1-launch-live.ts <out-folder>
import fs from "node:fs";
import { createServer } from "node:http";
import os from "node:os";
import path from "node:path";
import { hostBackups } from "@payroll/marketing-site-deploy";
import { passFloor } from
  "../../../packages/marketing/tests/marketing/floor-kit";
import { formRequest, receiveSite } from
  "../../../packages/host-prod/src/form-receiver";
import { sealedBackups } from
  "../../../packages/host-prod/src/sealed-backups";
import { build, STAGING_ENV, tools } from
  "../../../packages/site-deploy/tests/launch-site";
import { fakeCloudflare } from
  "../../../packages/site-deploy/tests/fake-cloudflare";
import { fakeCpanel, ROOT } from
  "../../../packages/site-deploy/tests/fake-cpanel";
import { storePicks } from "../../../tools/lib/pick-lock.mjs";
// @ts-expect-error a flow tool in plain JavaScript
import { launchPrint } from "../../../tools/lib/launch-print.mjs";
import { websiteOrderPort } from
  "../../../tools/lib/website-order-port.mjs";
import { CLIENT, jobWorld } from "../tests/job-world";
import { payByEvent } from "../tests/pay-by-event";
import { seedBuild } from "../tests/job-stage-view";
import { chromium } from "../tests/e2e/kit";

const PORT = 3157, URL_ = `http://localhost:${PORT}`;
const TOKEN = "cp-demo-token-live-Zx81kQ";
const DOMAIN = "www.demo.example";
const out = path.resolve(process.argv[2] ?? "wave1-launch");
const logged: string[] = [];
const say = (s: string) => process.stdout.write(`${s}\n`);
for (const s of ["stdout", "stderr"] as const) {
  const write = process[s].write.bind(process[s]);
  process[s].write = ((c: unknown, ...a: unknown[]) => {
    logged.push(String(c));
    return (write as (...x: unknown[]) => boolean)(c, ...a);
  }) as typeof process.stdout.write;
}

/** A database for the receiver's two statements, in memory. */
function sql() {
  const rows = new Map<string, string>();
  return { query: async (q: string, v: unknown[] = []) => {
    if (q.startsWith("insert into host_kv values ($1, $2, $3, $4)")) {
      rows.set(`${v[0]}/${v[1]}`, String(v[2]));
    }
    const got = q.startsWith("select value")
      ? rows.get(`${v[0]}/${v[1]}`) : undefined;
    return { rows: got ? [{ value: got }] : [] };
  } };
}

async function serve() {
  const next = (await import("next")).default;
  const app = next({ dev: true, port: PORT, dir: process.cwd() });
  await app.prepare();
  const handle = app.getRequestHandler();
  const server = createServer((q, r) => { void handle(q, r); });
  await new Promise<void>((ok) => server.listen(PORT, ok));
  return () => { server.close(); void app.close(); };
}

async function main() {
  fs.mkdirSync(out, { recursive: true });
  Object.assign(process.env, STAGING_ENV, { MARKETING_BASE_PATH: "",
    SITE_FORM_INBOX: "inbox@demo.example",
    MAIL_PROVIDER_URL: "https://mail.example/send",
    MAIL_FROM: "forms@app.example", MAIL_PROVIDER_KEY: "k" });
  const cp = await fakeCpanel(TOKEN);
  const cf = fakeCloudflare();
  // the client's host and the receiver are stand-ins on this machine
  const real = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = String(input instanceof Request ? input.url : input);
    const host = new URL(url, "http://localhost").hostname;
    if (!/\.example$|cloudflare\.com$|\.dev$/.test(host)) {
      return real(input, init);
    }
    const r = await api({ method: (init?.method ?? "GET") as "GET", url,
      headers: { ...(init?.headers as Record<string, string>) },
      ...(init?.body ? { body: init.body as string } : {}) });
    return new Response(r.body as BodyInit, { status: r.status,
      headers: r.headers });
  };
  const db = sql();
  const receiving = { db: db as never, time: {
    iso: () => new Date().toISOString(),
    ms: () => Date.now() },
  config: { app: { origin: "https://app.example" } } };
  const api: typeof cp.http = async (r) => {
    const u = new URL(r.url);
    if (u.hostname === "app.example") {
      const [, , site, id] = u.pathname.split("/");
      const res = await formRequest(receiving, new Request(r.url), site!,
        id!, { MAIL_PROVIDER_URL: "https://mail.example/send",
    MAIL_FROM: "forms@app.example", MAIL_PROVIDER_KEY: "k" });
      const body = new Uint8Array(await res.arrayBuffer());
      return { status: res.status, headers: {}, body };
    }
    return /cloudflare\.com$|\.dev$/.test(u.hostname) ? cf.http(r)
      : cp.http(r);
  };

  const w = await jobWorld();
  await payByEvent(w.w, CLIENT, w.orderId);
  await seedBuild(w.kit, w.job, {});
  await passFloor({ store: w.kit.ports.store,
    now: () => new Date().toISOString() }, CLIENT, w.job, 40);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wave1-launch-"));
  process.env["MARKETING_ORDERS_DIR"] = dir;
  fs.mkdirSync(path.join(dir, CLIENT));
  const file = path.join(dir, CLIENT, "order.json");
  const read = () => JSON.parse(fs.readFileSync(file, "utf8"));
  const site = build("First words");
  const at = path.join(dir, CLIENT, "build-1");
  for (const f of site.files) {
    fs.mkdirSync(path.dirname(path.join(at, f.path)), { recursive: true });
    fs.writeFileSync(path.join(at, f.path), f.bytes);
  }
  // a picture this route cannot copy, on the host and in the build
  fs.writeFileSync(path.join(at, "logo.png"), "new logo");
  cp.disk.set(`${ROOT}/logo.png`, Buffer.from("their old logo"));
  cp.disk.set(`${ROOT}/index.html`, Buffer.from("<html>OLD SITE"));
  fs.writeFileSync(`${at}.server.json`, site.config!);
  const hosting = { host: "other", registrar: "Demo Names",
    dnsHolder: "host", domain: DOMAIN };
  fs.writeFileSync(file, JSON.stringify({ orderId: "DEMO-1",
    jobNumber: w.job, client: CLIENT, signed: ["website-build"], hosting,
    records: [{ artifact: "website-build", kind: "make",
      buildDir: "build-1", finished: new Date().toISOString() }] }));
  await w.kit.ports.store.create(CLIENT, "job-hosting", {
    client: CLIENT, jobNumber: w.job, ...hosting,
    at: new Date().toISOString(),
    by: { kind: "client", id: w.owner.signer.userId } } as never);
  let approval: object | null = null;
  const stored = storePicks(w.kit.ports.store,
    () => new Date().toISOString());
  const picks = { ...stored, acts: async (c: string, j: string) => ({
    ...await (stored as unknown as { acts(c: string,
      j: string): Promise<object> }).acts(c, j), approval }) };
  const rows = new Map<string, string>();
  const sealed = sealedBackups({ get: async (k) => rows.get(k),
    put: async (k, v) => { rows.set(k, v); },
    keys: async (x) => [...rows.keys()].filter((k) => k.startsWith(x)),
    drop: async (k) => { rows.delete(k); } }, Buffer.alloc(32, 3),
  () => new Date().toISOString());
  const told: string[] = [];
  const deps = { env: process.env, tools: tools(), sleep: async () => {},
    backups: (j: string) => sealed.for(j),
    tell: async (_c: string, _j: string, m: string) => told.push(m),
    hostBackups: (h: never) => hostBackups(w.kit.ports.store, h),
    receive: (i: never) => receiveSite(receiving, { ...i as object,
      email: async () => "owner@demo.example" } as never),
    options: { secrets: w.kit.ports.secrets,
      adapter: w.kit.capabilities.adapter, http: api,
      review: { user: "reviewer", pass: "review-pass-demo" } } };
  const port = websiteOrderPort(CLIENT, { o1: file }, {}, false,
    { "site-launch": deps }, picks) as unknown as {
    state(c: string, id: string): Promise<{ step: string }>;
    run(c: string, id: string, s: string): Promise<{ ok: boolean;
      note?: string; message?: string }> };
  const tick = async () => {
    const step = (await port.state(CLIENT, "o1")).step;
    if (!step.startsWith("site-")) return `order stands at ${step}`;
    const r = await port.run(CLIENT, "o1", step);
    await port.state(CLIENT, "o1");
    return `${step} -> ${r.ok ? r.note : r.message}`;
  };

  const stop = await serve();
  const browser = await chromium.launch();
  const open = async (width = 1440, height = 900) => {
    const ctx = await browser.newContext({ deviceScaleFactor: 2,
      viewport: { width, height } });
    await ctx.addCookies([{ name: "mf_session", value: w.owner.session,
      url: URL_ }]);
    return ctx.newPage();
  };
  const job = `/client/job/${w.job}`;
  const go = (p: Awaited<ReturnType<typeof open>>, q: string) =>
    p.goto(`${URL_}${job}${q}`, { waitUntil: "networkidle",
      timeout: 240_000 });
  const shoot = async (q: string, card: string, name: string) => {
    for (const lang of ["en", "ar"]) {
      for (const [size, width, height] of
        [["phone", 390, 844], ["computer", 1440, 900]] as const) {
        const p = await open(width, height);
        await go(p, `${q}${q.includes("?") ? "&" : "?"}lang=${lang}`);
        const over = await p.evaluate(() =>
          document.documentElement.scrollWidth - window.innerWidth);
        await p.locator(`[data-testid=${card}]`).screenshot({
          type: "jpeg", quality: 70,
          path: path.join(out, `${name}-${lang}-${size}.jpg`) });
        say(`  screen ${name} ${lang} ${size}: sideways ${over}px`);
        await p.context().close();
      }
    }
  };

  say("1. staging, then the client approves");
  say(await tick());
  approval = { version: 1, approvedBy: { name: "Noor Owner" },
    at: new Date().toISOString(), ...launchPrint(read(), file) };
  say(await tick());
  say("2. the access screen");
  await shoot("?on=cpanel", "host-access", "access-empty");
  const page = await open();
  const fill = async (token: string) => {
    await go(page, "?on=cpanel");
    const f = page.locator("[data-testid=access-form]");
    await f.locator("[name=h_host]").fill("cp.demo.example");
    await f.locator("[name=h_cpanelUser]").fill("bakery");
    await f.locator("[name=h_docroot]").fill(ROOT);
    await f.locator("[name=token]").fill(token);
    await f.locator("[name=owns]").check();
    await f.locator("button[type=submit]").click();
    await page.waitForURL(/la=/, { timeout: 120_000 });
    return page.locator("[data-testid=access-outcome]").innerText();
  };
  say(`wrong key: ${await fill("not-the-key")}`);
  await shoot("?on=cpanel&la=token-rejected", "host-access",
    "access-refused");
  say(`right key: ${await fill(TOKEN)}`);
  await shoot("?la=saved", "host-access", "access-held");
  say("3. publishing meets files it cannot copy");
  say(await tick());
  const problem = read().siteLaunch.problem;
  say(`order keeps: files ${JSON.stringify(problem.files)}, host key `
    + problem.hostKey);
  say(`live page still: ${cp.disk.get(`${ROOT}/index.html`)}`);
  await shoot("", "host-backup", "backup-waiting");
  say("4. the client confirms; the next tick goes on by itself");
  await go(page, "?lang=en");
  const card = page.locator("[data-testid=host-backup]");
  await card.locator("[name=made]").check();
  await card.locator("button[type=submit]").click();
  await page.waitForURL(/hb=ok/, { timeout: 120_000 });
  say(await tick());
  const served = String(cp.disk.get(`${ROOT}/en/contact/index.html`));
  say(`served form posts to: ${/action="([^"]+)"/.exec(served)?.[1]}`);
  say(`logo now: ${cp.disk.get(`${ROOT}/logo.png`)}`);
  say(await tick());
  await shoot("", "host-access", "access-live");
  // what the client reads when a later launch waits on them
  const order = read();
  fs.writeFileSync(file, JSON.stringify({ ...order, siteLaunch: {
    ...order.siteLaunch, problem: { code: "wrong-domain" } } }));
  await shoot("", "host-access", "waits");
  fs.writeFileSync(file, JSON.stringify(order));
  say(`key in the order file: ${fs.readFileSync(file, "utf8")
    .includes(TOKEN)}; in anything printed: ${logged.join("")
    .includes(TOKEN)}`);
  const rec = await w.kit.ports.store.get(CLIENT, "job-host-access",
    w.job);
  say(`key in the access record: ${JSON.stringify(rec).includes(TOKEN)}`);
  say(`team told: ${told.length}`);
  say(`kept copies: ${rows.size}, readable without the key: ${[
    ...rows.values()].join("").includes("their old")}`);
  const ask = (patch: object) => {
    const now = read();
    fs.writeFileSync(file, JSON.stringify({ ...now, siteLaunch: {
      ...now.siteLaunch, ...patch } }));
  };
  const front = () => String(cp.disk.get(`${ROOT}/index.html`));
  say("5. the client edits a page by hand, then the way back is asked");
  const ours = cp.disk.get(`${ROOT}/index.html`)!;
  cp.put(`${ROOT}/index.html`, Buffer.from("<html>MENDED BY HAND"));
  ask({ rollbackAsked: 1 });
  say(await tick());
  say(`their edit after it: ${front()}`);
  say("6. the page is as we sent it again; the next tick goes on");
  cp.put(`${ROOT}/index.html`, ours);
  say(await tick());
  say(`front page: ${front().slice(0, 14)}; record kept: ${
    read().siteLaunch.restore?.pending}; names: ${JSON.stringify(
    read().siteLaunch.problem?.files)}`);
  await shoot("", "host-access", "left-behind");
  say("7. the team closes it; nothing more is written");
  const writes = cp.state.writes;
  ask({ closeRestore: 2 });
  say(await tick());
  say(`writes: ${cp.state.writes - writes}; record kept: ${
    Boolean(read().siteLaunch.restore)}; order stands: ${await tick()}`);
  await browser.close();
  stop();
  cp.close();
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
