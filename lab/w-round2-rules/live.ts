// A live run of the real services over the in-memory host, a real
// Postgres (in process) and a real browser. Stand-ins for the payment
// and message providers; no paid call, nobody contacted.
//   node --import tsx lab/w-round2-rules/live.ts
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { marketingClientWordIn } from
  "../../packages/contract/src/marketing-hidden-names";
import { marketingPgTries } from
  "../../packages/host-prod/src/try-counter";
import { pgliteRunner } from "../../packages/host-pg/src/runner-pglite";
import { migrateAll } from "../../packages/host-prod/src/migrate";
import { createRead } from "../../packages/site-look/src/read";
import {
  marketingFileSupport, marketingFixture, marketingMemoryStore,
  marketingQueue, marketingToolHost,
} from "../../packages/marketing/src/marketing";
import { MarketingOperatorSettings } from
  "../../packages/contract/src/index";
import { CLIENT, getDoc, m2aRig, runFor, storeDoc } from
  "../../packages/marketing/tests/marketing/services/m2a-kit";
import { rig, uid } from
  "../../packages/marketing/tests/marketing/services/kit";

const say = (what: string, got: unknown) =>
  console.log(`${what}: ${JSON.stringify(got)}`);
const PERIOD = "2026-12-01-31d";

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

async function words() {
  for (const t of ["Our agents finished it", "أنجزه وكلاؤنا",
    "Our estate agents finished the viewing"]) {
    say(`client words "${t}"`, marketingClientWordIn(t));
  }
}

await words();
await billing();
await release();
await support();
await site();
