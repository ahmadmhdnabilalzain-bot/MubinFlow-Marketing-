// A client with a full thread, made by the flow's own functions where
// they can run here: an intake chat, a zip delivery with its message,
// the follow-up "no host yet" and its 30-day reminder, a site-live
// notice and an adjustment chat. For the thread tests and the live run.
import { createCited, dropStandIn }
  from "../../../packages/marketing/tests/marketing/services/inputs-kit";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { runScheduler } from "@payroll/marketing-site-deploy";
import {
  marketingBuildZip, marketingDeliveryText, marketingFollowUpTick,
  marketingMemoryChannel, marketingRaiseNoHost,
  type MarketingIntakeAgent,
} from "@payroll/marketing/marketing";
import { marketingDeliveryKey } from "@payroll/contract";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import { keepZip } from "@payroll/marketing-worker-service";
import { chatAct, noChatReviewer } from "../src/server/chat-run";
import { CLIENT, jobWorld } from "./job-world";
import { payOrder } from "./concept-seed";

type W = Awaited<ReturnType<typeof jobWorld>>;
export const ZIP_SITE = [{ path: "index.html",
  bytes: Buffer.from("<h1>Kestrel Bakery</h1>") },
{ path: "assets/style.css", bytes: Buffer.from("h1{color:#222}") }];

const agent: MarketingIntakeAgent = async () => ({
  say: "Welcome. Tell me about the bakery, please." });

export async function seedThread(w: W, o: { build?: boolean } = {}) {
  const s = w.kit.ports.store, ports = w.kit.ports;
  const who = { agent, reviewer: noChatReviewer };
  await chatAct(ports, who, { kind: "start", client: CLIENT,
    order: w.orderId });
  await chatAct(ports, who, { kind: "reply", client: CLIENT,
    text: "A family bakery in Dubai." });
  const { bytes } = await marketingBuildZip("Kestrel Bakery", ZIP_SITE);
  const at = new Date(Date.now() + 1000).toISOString();
  const d = { client: CLIENT, jobNumber: w.job, version: 1,
    kind: "zip" as const, host: "none-yet" as const,
    name: `${w.job}-v1.zip`, stored: keepZip(CLIENT, bytes),
    sha256: createHash("sha256").update(bytes).digest("hex"),
    bytes: bytes.length, files: [{ path: "index.html", bytes: 23 }], at };
  await s.create(CLIENT, "job-delivery", d);
  // the zip leaves only once approved by the client and paid (4kv)
  await payOrder(w.kit, w.orderId);
  for (const version of [1, 2]) {
    await s.create(CLIENT, "job-approval", { client: CLIENT,
      jobNumber: w.job, version, at,
      approvedBy: { name: "Noor Owner", role: "client-owner" },
      proof: "the approve button on the job page" });
  }
  await s.create(CLIENT, "client-message", { id: `${w.job}/delivery-v1`,
    client: CLIENT, jobNumber: w.job, direction: "out", state: "queued",
    reason: "delivery", text: marketingDeliveryText("Kestrel Bakery"),
    delivery: marketingDeliveryKey(d), at });
  await s.transaction(CLIENT, (tx) =>
    marketingRaiseNoHost(tx, CLIENT, w.job, at));
  const later = new Date(Date.parse(at) + 31 * 86_400_000).toISOString();
  await marketingFollowUpTick({ store: s, now: () => later }, CLIENT);
  await seedAdjust(w, o.build ?? false);
  return { zip: bytes, delivery: d, later };
}

async function seedAdjust(w: W, build: boolean) {
  const s = w.kit.ports.store;
  if (build) {
    const f = loadFixture("website-build");
    const { release: _r, ...base } = f["envelope"] as
      { release?: unknown };
    await createCited(s, CLIENT, { client: CLIENT, jobNumber: w.job,
      envelope: { ...base, client: CLIENT, version: 40,
        status: "signed-off", signOff: { by: "operations-manager",
          date: "2027-07-01" } }, body: f["body"] } as never);
  }
  // the zips here are of a site with no pictured concept: the one filed
  // only so that other documents have what they cite is taken away, or
  // the release check compares a picture this world never made (4qh)
  await dropStandIn({ client: CLIENT, ports: { store: s } } as never,
    "website-concept", 1);
  const t = (n: number) => new Date(Date.now() + 5000 + n).toISOString();
  await s.create(CLIENT, "adjust-chat", { client: CLIENT,
    jobNumber: w.job, turns: [
      { from: "client", text: "Please make the phone number larger.",
        at: t(1) },
      { from: "agent", text: "I will make it larger. Shall I?",
        at: t(2) }] });
}

/** The site goes live through the real scheduler (4qz): a local
 * server stands for the client's domain, the scheduler checks it,
 * queues the note and hands every queued message to a memory channel
 * (which files a `/sent` copy of each, as the real sender does), a
 * day after `after`: the client got a host a day after the reminder. */
export async function seedSiteLive(w: W, after: string) {
  const store = w.kit.ports.store;
  const hosted = await store.create(CLIENT, "job-hosting", {
    client: CLIENT, jobNumber: w.job, host: "cloudflare",
    domain: "kestrelbakery.ae", registrar: "Cloudflare",
    dnsHolder: "cloudflare", at: new Date(Date.parse(after)
      + 86_400_000).toISOString(),
    by: { kind: "client", id: w.owner.signer.userId } });
  if (!hosted.ok) throw new Error(hosted.message);
  const page = Buffer.from("<h1>Kestrel Bakery</h1>");
  const server = createServer((_q, r) => { r.end(page); });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const port = (server.address() as AddressInfo).port;
  const kept = new Map<string, string>();
  try { return await runScheduler({
    env: { store, now: () => new Date(Date.parse(after) + 86_400_000)
      .toISOString() },
    records: { get: async <T>(c: string, k: string) => {
      const v = kept.get(`${c}|${k}`);
      return v === undefined ? undefined : JSON.parse(v) as T;
    }, put: async (c, k, v) => { kept.set(`${c}|${k}`,
      JSON.stringify(v)); } },
    channel: marketingMemoryChannel(),
    emailOf: async () => "owner@kestrel.example",
    clients: async () => [CLIENT],
    liveInput: async (_c, job, domain) => ({ jobNumber: job, domain,
      version: 1,
      pages: [{ path: "/", bytes: page }] }),
    http: async (r) => {
      const res = await fetch(`http://127.0.0.1:${port}`
        + new URL(r.url).pathname);
      return { status: res.status, headers: {},
        body: new Uint8Array(await res.arrayBuffer()) };
    } });
  } finally { server.close(); }
}
