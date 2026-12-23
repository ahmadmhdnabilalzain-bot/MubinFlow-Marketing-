// A live run of the real services over the in-memory host, a real
// Postgres (in process) and a real browser. Stand-ins for the payment
// and message providers; no paid call, nobody contacted.
//   node --import tsx lab/w-round2-rules/live.ts
import { createServer } from "node:http";
import { loadFixture } from
  "../../packages/contract/tests/marketing-fixture";
import { pgStore } from "../../packages/host-pg/src/store";
import {
  marketingAdjustmentAsked, marketingOpenJob,
  marketingRefuse,
} from "../../packages/marketing/src/marketing";
import { createRequire } from "node:module";
import { marketingClientWordIn } from
  "../../packages/contract/src/marketing-hidden-names";
import { marketingPgTries } from
  "../../packages/host-pg/src/try-counter";
import { pgliteRunner } from "../../packages/host-pg/src/runner-pglite";
import { migrateAll } from "../../packages/host-prod/src/migrate";
import { createRead } from "../../packages/site-look/src/read";
import {
  marketingFileSupport, marketingFixture, marketingFlagger,
  marketingMemoryStore, marketingMessagesScripted, marketingQueue,
  marketingSendPass, marketingToolHost,
} from "../../packages/marketing/src/marketing";
import { MarketingOperatorSettings } from
  "../../packages/contract/src/index";
import { CLIENT, getDoc, m2aRig, runFor, storeDoc } from
  "../../packages/marketing/tests/marketing/services/m2a-kit";
import { marketingToolMessage } from
  "../../packages/marketing/src/marketing/services/toolhost-message";
import { t9Rig } from
  "../../packages/marketing/tests/marketing/services/t9-kit";
import { fx } from "../../packages/marketing/tests/marketing/kit";
import { rig, uid } from
  "../../packages/marketing/tests/marketing/services/kit";

const say = (what: string, got: unknown) =>
  console.log(`${what}: ${JSON.stringify(got)}`);
const PERIOD = "2026-12-01-31d";

const C = "rimal-cafe";

async function billing() {
  const r = await rig();
  const input = async (id: string) => ({ session: r.owner,
    client: r.client, id, period: PERIOD, cardRef: await r.card(),
    documents: [{ artifact: "budget-allocation", version: 1 }],
    standingReleases: [] });
  r.host.test.payments.script(["timeout"]);
  const a: any = await r.billing.approvePlan(await input(uid(1)));
  say("first approval, the provider times out", a.code);
  const b: any = await r.billing.approvePlan(await input(uid(2)));
  say("another approval settles the claim", b.code);
  say("the plan in force", await r.billing.planInForce(
    { client: r.client, period: PERIOD }));
  say("cards charged", r.host.test.payments.effects());
}

async function support() {
  const require = createRequire(new URL(
    "../../packages/host-prod/package.json", import.meta.url));
  const { PGlite } = require("@electric-sql/pglite");
  const db = pgliteRunner(await PGlite.create());
  await migrateAll(db, { at: () => new Date().toISOString() });
  const env = { store: marketingMemoryStore(), limit: marketingPgTries(db),
    fallbackClient: "operator-own", now: () => new Date().toISOString() };
  const codes: string[] = [];
  for (let n = 0; n < 7; n++) {
    const r = await marketingFileSupport(env, { client: null,
      topic: "other", email: "a@placeholder.example", visitor: "v-1",
      message: "hello", lang: "en" });
    codes.push(r.ok ? "filed" : r.code);
  }
  say("seven filings from one address, counted in Postgres", codes);
  await db.close?.();
}

async function site() {
  const s = createServer((req, res) => {
    if (req.url === "/go") {
      res.writeHead(302, { location: "http://169.254.169.254/latest/" });
    } else res.writeHead(200, { "content-type": "text/plain" });
    res.end("ok");
  });
  await new Promise<void>((ok) => s.listen(0, "127.0.0.1", ok));
  const port = (s.address() as { port: number }).port;
  // the stand-in names resolve to this machine; only "inside" is private
  const read = createRead({ files: {} as never,
    resolve: async (h: string) => h === "inside.example"
      ? ["10.0.0.5"] : ["127.0.0.1"],
    isPrivate: (ip: string) => ip.startsWith("10.") });
  for (const [what, address] of [
    ["a public name", `http://shop.example:${port}/`],
    ["a name resolving to a private address", "http://inside.example/"],
    ["a redirect to the metadata address", `http://shop.example:${port}/go`],
  ] as const) {
    const host = new URL(address).hostname;
    const got: any = await read.text("c", { address, allowed: [host] });
    say(what, got.ok ? { status: got.status } : got.message);
  }
  s.close();
}

async function release() {
  const r = await m2aRig();
  await storeDoc(r, "client-update", 1, "draft", {}, CLIENT, false,
    (b: unknown) => JSON.parse(JSON.stringify(b)
      .replace(/[\u0600-\u06FF]/g, "a")));
  const tools = marketingToolHost(r.ports, { flagAction: async () =>
    ({ ok: false, code: "port-failed", message: "down" }) } as never, {});
  const { host } = await runFor({ ...r, tools }, "account-manager",
    "show", "client-update");
  await host.call("release_request", { client: CLIENT,
    action: "send-client-update", summary: "Here is the update",
    ref: { artifact: "client-update", version: 1 } });
  const l: any = await r.ports.store.list(CLIENT, "action");
  const a = l.records[0].record;
  say("flags unreadable: the action", a.state);
  const settings = MarketingOperatorSettings.parse(
    marketingFixture("operator-settings"));
  const queue = marketingQueue(r.ports, async () => settings);
  const session = (r.host.test.identity.signIn({ userId: "u-op-1",
    name: "Olu Operator", role: "operator" }, null) as
    { session: string }).session;
  const got: any = await queue.release({ session, client: CLIENT,
    shown: [{ action: a.id, hash: a.payload.hash }] });
  say("the operator releases it", got.ok);
  const d: any = await getDoc(r, "client-update", 1);
  say("the document is now", d.record.envelope.status);
}

async function heldSend() {
  const r = await t9Rig();
  await storeDoc(r, "email-campaign", 1, "signed-off", { signOff: {
    by: "performance-lead", date: "2026-12-06" } });
  const p: any = await r.ports.store.get(CLIENT, "profile", CLIENT);
  const profile = p.ok ? p.record : fx("profile", CLIENT);
  const next = { ...profile, regulated: { ...profile.regulated,
    verdict: "regulated", value: true, sectors: ["health"] } };
  if (p.ok) {
    await r.ports.store.replace(CLIENT, "profile", next, p.version);
  } else await r.ports.store.create(CLIENT, "profile", next);
  const people = { consent: async (client: string, customer: string,
    consent: string) => ({ ok: true, consent: { client, customer, consent,
    givenAt: "2026-11-01T09:00:00.000Z", how: "form" } }) };
  const m = marketingMessagesScripted();
  const ports = { ...r.ports, people: people as never };
  const env = { ports, flagger: marketingFlagger(ports as never),
    run: { client: CLIENT, agent: "crm-email-specialist", step: {},
      task: { period: PERIOD, agent: "crm-email-specialist" } },
    opts: { parts: { messages: m } } };
  const send = async () => ((await marketingToolMessage(env as never,
    { client: CLIENT, key: "send-key-0001", channel: "email",
      campaign: { artifact: "email-campaign", version: 1 },
      audience: ["ana-1"], subject: "Eid hours",
      body: "Open until late." })) as any).output;
  const first = await send();
  say("a regulated client's send", [first.state, first.flags]);
  r.host.test.clock.advance(60_000);
  const session = (r.host.test.identity.signIn({ userId: "u-owner-1",
    name: "Sam Owner", role: "client-owner" }, CLIENT) as
    { session: string }).session;
  const queue = marketingQueue(ports as never, async () =>
    MarketingOperatorSettings.parse(marketingFixture("operator-settings")));
  const a: any = await r.ports.store.get(CLIENT, "action", first.action);
  const got: any = await queue.release({ session, client: CLIENT,
    shown: [{ action: first.action, hash: a.record.payload.hash }] });
  say("the client owner releases it", got.ok);
  const pass = marketingSendPass({ ports, messages: m,
    flagger: marketingFlagger(ports as never) });
  say("the worker's pass, no agent", await pass.runClient(CLIENT));
  say("a second pass", await pass.runClient(CLIENT));
  const later = await send();
  say("the tool asked later", [later.sent, later.replayed]);
  say("messages handed to the sender", m.log.length);
}

/** A change asked on a Postgres store whose step filing fails once: no
 * round may be left, and the next ask must go through. */
async function change() {
  const require = createRequire(new URL(
    "../../packages/host-prod/package.json", import.meta.url));
  const { PGlite } = require("@electric-sql/pglite");
  const db = pgliteRunner(await PGlite.create());
  const now = () => new Date().toISOString();
  await migrateAll(db, { at: now });
  const clock = {
    now: async () => ({ ok: true as const, instant: now() }),
    localDate: async () => ({ ok: true as const, date: now().slice(0, 10) }),
  };
  const store = pgStore(db, { clock });
  await store.create("operator-own", "client-number",
    { client: "operator-own", n: 42, owner: C, at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0042",
    strict: true, createdAt: now() });
  const j = await marketingOpenJob({ store, now }, { client: C,
    kind: "website", title: "Site",
    by: { kind: "agent", id: "operations-manager" } });
  const job = j.ok ? j.job.number : "";
  const f = loadFixture("website-build");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  await store.create(C, "document", { client: C, jobNumber: job,
    envelope: { ...base, client: C, version: 40, status: "signed-off",
      signOff: { by: "operations-manager", date: "2027-07-01" } },
    body: f["body"] } as never);
  let down = true;
  const flaky: typeof store = { ...store, transaction: (c, work) =>
    store.transaction(c, (tx) => work({ ...tx, create: ((cl, col, rec) =>
      col === "step-record" && down
        ? Promise.resolve(marketingRefuse("store-failed", "down"))
        : tx.create(cl, col, rec)) as typeof tx.create })) };
  const ask = () => marketingAdjustmentAsked({ store: flaky, now }, C, job,
    { kind: "client", id: "owner" }, "Make the phone number larger");
  const count = async () => {
    const r = await store.list(C, "job-adjustment");
    return r.ok ? r.records.length : -1;
  };
  say("step filing down, the ask answers", (await ask()).ok);
  say("rounds left in Postgres", await count());
  down = false;
  say("asked again", (await ask()).ok);
  say("rounds in Postgres", await count());
  await db.close?.();
}

async function words() {
  for (const t of ["Our agents finished it", "أنجزه وكلاؤنا",
    "Our estate agents finished the viewing"]) {
    say(`client words "${t}"`, marketingClientWordIn(t));
  }
}

await words();
await billing();
await release();
await heldSend();
await support();
await change();
await site();
