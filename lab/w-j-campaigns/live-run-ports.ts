// Live run (LEDGER 4kg) of the real doors of the scheduling order, on a
// real queue (PGlite) and fakes: the social order's pieces, the order's
// config, the Zernio key from a stored secret, the spend rule asked by
// the worker, a post unit held while unpaid, sent once when paid, the
// campaign approved by the signed-in client, and live-off refusing a
// real send. Nothing leaves the process; cost USD 0; no model call.
// Run from packages/queue:
//   node --import tsx ../../lab/w-j-campaigns/live-run-ports.ts
import { writeFileSync } from "node:fs";
import { fakeZernio } from "../../packages/connect-zernio/src";
import {
  enqueue, getUnit, POST_KIND, POST_QUEUE_SETTINGS, releaseHeld, workRound,
} from "../../packages/queue/src";
import { createRequire } from "node:module";
import { pgliteRunner } from "../../packages/host-pg/src";
import { migrateQueue } from "../../packages/queue/src";
import { queuedMessages }
  from "../../packages/worker-service/src/client-messages";
import { memoryRecords }
  from "../../packages/worker-service/src/records";
import { SERVICE_DEFAULTS }
  from "../../packages/worker-service/src/settings";
import {
  approveCampaign, ORDERS, schedulePorts,
} from "../../packages/worker-service/src/schedule-ports";
import { postHandler }
  from "../../packages/worker-service/src/schedule-post-handler";
import { scheduleOrderJobs }
  from "../../packages/worker-service/src/schedule-order";

const out: string[] = [];
const say = (s = "") => { out.push(s); console.log(s); };
const T0 = "2026-12-21T06:00:00Z";
const { PGlite } = createRequire(new URL(
  "../../packages/queue/package.json", import.meta.url))(
  "@electric-sql/pglite");
const db = pgliteRunner(await PGlite.create() as never);
await migrateQueue(db, () => T0);
let t = Date.parse(T0);
const clock = Object.assign(() => t, { set: (x: number) => { t = x; } });
const records = memoryRecords();
const fake = fakeZernio([
  { accountId: "ig1", platform: "instagram", username: "bakery",
    profileId: "p1", ads: false },
  { accountId: "ad1", platform: "meta-ads", username: "bakery",
    profileId: "p1", ads: true }]);
let now = T0;
let paid = false;
const piece = (id: string, o: object) => ({ id, kind: "post", platform:
  "instagram", day: "2026-12-23", caption: { en: `Fresh ${id}`,
  ar: "خبز طازج" }, files: [`${id}.png`], standIn: false, stage: "first",
reminded: false, revised: false, shownAt: "2026-12-19T08:00:00Z", ...o });
await records.put(ORDERS, "demo-bakery/o1", { profileId: "p1", platforms:
  ["instagram"], campaign: true, periodStart: "2026-12-01", periodDays: 30,
contentOrder: "s1", campaignBudget: { dailyAed: 50, days: 4, sendsTo:
  "https://bakery.example/menu", objective: "engagement" } });
await records.put("social-form", "demo-bakery/s1", { platforms: [{
  platform: "instagram", handle: "" }], goal: "g", package: 1, answers: {} });
await records.put("social-order", "demo-bakery/s1", { step: "x", since: T0,
  pieces: [piece("reel-1", { status: "approved", approvedBy: "client" }),
    piece("post-2", { status: "approved", approvedBy: "silence",
      shownAt: "2026-12-18T08:00:00Z" }),
    piece("post-4", { status: "approved", approvedBy: "silence" }),
    piece("post-3", { status: "waiting", shownAt: "2026-12-21T05:00:00Z" })]
});
const secretReads: string[] = [];
const ports = await schedulePorts({ records, http: fake.http,
  now: () => now, settings: { agencyAccountIds: ["ours1"], zernio: {
    keySecret: "zernio-key", redirectUrl: "https://app.example/linked",
    live: true } },
  secrets: { get: async (n) => { secretReads.push(n); return "k-live"; } },
  files: { read: async () => new Uint8Array(16).fill(5) },
  socialFacts: async () => ({ regulated: false }),
  maySpend: async () => ({ ok: true }),
  enqueue: (u) => enqueue(db, clock, u) });
const e = { records, settings: SERVICE_DEFAULTS, owner: "t", ports: {},
  host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
    store: { get: async () => ({ ok: false }) } } } } as never;
const worker = { db, now: clock, id: "w1", slots: 3, settings:
  POST_QUEUE_SETTINGS, handlers: { [POST_KIND]: postHandler(e, ports,
    () => now) }, maySpend: async () => paid ? { ok: true as const }
  : { ok: false as const, reason: "payment: unpaid" } };
const tick = async (at: string, what: string) => {
  now = at; clock.set(Date.parse(at));
  const ran = await scheduleOrderJobs(e, ports, "demo-bakery", at);
  say(`${at}  ${what}\n   -> ${ran.map((x) => `${x.slot}:${x.state}`)
    .join(", ")}`);
};

say("LIVE RUN of the real doors on a real queue and fakes (cost USD 0)");
say(`secret read by name only: ${JSON.stringify(secretReads)}`);
await tick(T0, "pieces read from the social order; posts queued");
const units = [];
for (const id of ["reel-1", "post-2", "post-3", "post-4"]) {
  const u = await getUnit(db, `post-demo-bakery-o1-${id}-0`);
  units.push(`${id}: ${u ? u.state : "not queued"}`);
}
say(`   units: ${units.join("; ")}`);
say(`   worker round 1 (unpaid): ran ${await workRound(worker)}; posts at `
  + `the fake: ${fake.posts.size}`);
for (const id of ["reel-1", "post-2"]) {
  const u = await getUnit(db, `post-demo-bakery-o1-${id}-0`);
  say(`   ${id}: ${u?.state} (${u?.heldReason ?? ""})`);
  await releaseHeld(db, clock, `post-demo-bakery-o1-${id}-0`);
}
say("   (post-3 was never approved; post-4 was approved by silence at 46 "
  + "hours, which the engine's rule refuses: held, not queued)");
paid = true;
say(`   payment arrives; worker round 2: ran ${await workRound(worker)}; `
  + `posts at the fake: ${fake.posts.size}`);
await tick("2026-12-21T07:00:00Z", "the order takes the results in; the "
  + "campaign is proposed");
const plan = await ports.proposeCampaign("demo-bakery", "o1",
  await ports.zernio.accounts("p1"), ["post-1"]);
say(`   proposed: ${JSON.stringify(plan)}`);
say(`   a stranger's tap: ${JSON.stringify(await approveCampaign(records, {
  client: "demo-bakery", order: "o1", campaign: "o1-c1", by: "X",
  signedInAs: "another-co", at: now }))}`);
say(`   the client's tap:  ${JSON.stringify(await approveCampaign(records, {
  client: "demo-bakery", order: "o1", campaign: "o1-c1", by: "Mariam",
  signedInAs: "demo-bakery", at: now }))}`);
await tick("2026-12-21T08:00:00Z", "campaign started as approved");
say(`   campaigns at the fake: ${fake.campaigns.size}`);
const calls = JSON.stringify(fake.calls);
const bodies = fake.calls.filter((c) => c.url.endsWith("/posts")).map(
  (c) => c.body as { mediaItems?: { type: string; url: string }[] });
say(`   files uploaded once for the same bytes: ${fake.uploads.size} upload `
  + `for ${bodies.length} posts; attached: ${JSON.stringify(
    bodies.map((b) => b.mediaItems?.[0]?.url))}`);
say(`   what storage was sent: ${JSON.stringify([...fake.uploads.values()])}`);
say(`   any call naming an account of ours: ${calls.includes("ours1")}`);
const live = await schedulePorts({ records, http: fake.http, now: () => now,
  settings: { agencyAccountIds: [], zernio: { keySecret: "zernio-key",
    redirectUrl: "https://app.example/linked", live: false } },
  secrets: { get: async () => "k" }, socialFacts: async () =>
    ({ regulated: false }), maySpend: async () => ({ ok: true }),
  enqueue: async () => undefined });
const before = fake.posts.size;
const refused = await live.zernio.post({ content: "x", idempotencyKey:
  "z", platforms: [{ platform: "instagram", accountId: "ig1" }],
scheduledFor: "2026-12-30T10:00:00Z" }).then(() => "sent",
  (x: Error) => `refused: ${x.message}`);
say(`   with live off: ${refused}; posts at the fake unchanged: ${
  fake.posts.size === before}`);
say();
say("Messages queued for the client:");
for (const m of await queuedMessages(records)) say(`   [${m.key}] ${m.en}`);
writeFileSync(new URL("./live-run-ports.txt", import.meta.url),
  `${out.join("\n")}\n`);
process.exit(0);
