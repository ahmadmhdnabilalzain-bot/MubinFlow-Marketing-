// The world of the launch screens' live run: a made-up bakery's job
// with a build, the order the runner ticks, and a stand-in Cloudflare.
// Nothing real is called, deployed or mailed. The app and the runner
// share this one process, and so the one store.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { passFloor } from
  "../../../packages/marketing/tests/marketing/floor-kit";
import { fakeCloudflare } from
  "../../../packages/site-deploy/tests/fake-cloudflare";
import { build, STAGING_ENV, tools } from
  "../../../packages/site-deploy/tests/launch-site";
import { websiteOrderPort } from "../../../tools/lib/website-order-port.mjs";
import { storePicks } from "../../../tools/lib/pick-lock.mjs";
import { CLIENT, jobWorld } from "../tests/job-world";
import { payByEvent } from "../tests/pay-by-event";
import { seedBuild } from "../tests/job-stage-view";

type Port = {
  state(c: string, id: string): Promise<{ step: string }>;
  run(c: string, id: string, step: string):
  Promise<{ ok: boolean; note?: string; message?: string }>;
};

/** Every request of this process to the host or a served address goes
 * to the stand-in; the app's own localhost requests pass. */
function standIn() {
  const cf = fakeCloudflare();
  const real = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = String(input instanceof Request ? input.url : input);
    const host = new URL(url, "http://localhost").hostname;
    if (!/cloudflare\.com$|\.dev$|\.example$/.test(host)) {
      return real(input, init);
    }
    const r = await cf.http({ method: (init?.method ?? "GET") as "GET",
      url, headers: { ...(init?.headers as Record<string, string>) },
      ...(init?.body ? { body: init.body as string } : {}) });
    return new Response(r.body as BodyInit, { status: r.status,
      headers: r.headers });
  };
  return cf;
}

export async function launchWorld() {
  Object.assign(process.env, STAGING_ENV, {
    SITE_FORM_INBOX: "inbox@demo.example",
    MARKETING_SITE_MAIL_SENDING: "on", MARKETING_BASE_PATH: "" });
  const cf = standIn();
  const w = await jobWorld();
  await payByEvent(w.w, CLIENT, w.orderId);
  await seedBuild(w.kit, w.job, {});
  // the build's quality verdict, seeded: the gates are not this walk's
  await passFloor({ store: w.kit.ports.store,
    now: () => new Date().toISOString() }, CLIENT, w.job, 40);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "launch-screens-"));
  // where the app's approve button reads the order (LEDGER 4qh)
  process.env["MARKETING_ORDERS_DIR"] = dir;
  fs.mkdirSync(path.join(dir, CLIENT), { recursive: true });
  const file = path.join(dir, CLIENT, "order.json");
  const read = () => JSON.parse(fs.readFileSync(file, "utf8"));
  writeOrder(dir, file, w.job);
  const told: string[] = [];
  const deps = { env: process.env, tools: { ...tools() },
    tell: async (_c: string, _j: string, m: string) => told.push(m),
    options: { secrets: w.kit.ports.secrets,
      adapter: w.kit.capabilities.adapter, http: cf.http,
      review: { user: "reviewer", pass: "review-pass-demo" } } };
  const port = websiteOrderPort(CLIENT, { o1: file }, {}, false,
    { "site-launch": deps }, storePicks(w.kit.ports.store,
      () => new Date().toISOString())) as unknown as Port;
  /** One tick of the runner: the step the order stands at, run. */
  const tick = async () => {
    const at = (await port.state(CLIENT, "o1")).step;
    if (!at.startsWith("site-")) return `order stands at ${at}`;
    const r = await port.run(CLIENT, "o1", at);
    await port.state(CLIENT, "o1");
    return `${at} -> ${r.ok ? r.note : r.message}`;
  };
  return { ...w, cf, dir, file, read, tick, told };
}

/** The made-up build on disk and the order that carries it. */
function writeOrder(dir: string, file: string, job: string) {
  const site = build("First words");
  const out = path.join(path.dirname(file), "build-1");
  for (const f of site.files) {
    fs.mkdirSync(path.dirname(path.join(out, f.path)), { recursive: true });
    fs.writeFileSync(path.join(out, f.path), f.bytes);
  }
  fs.writeFileSync(`${out}.server.json`, site.config!);
  fs.writeFileSync(file, JSON.stringify({ orderId: "DEMO-1",
    jobNumber: job, client: CLIENT, signed: ["website-build"],
    records: [{ artifact: "website-build", kind: "make",
      buildDir: "build-1", finished: new Date().toISOString() }] }, null,
  2));
}
