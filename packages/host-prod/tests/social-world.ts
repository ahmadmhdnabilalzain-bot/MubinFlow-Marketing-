// A client with a sign-up order for the content package, its signed
// brief and (when asked) its verified payment: shared by the tests of
// the social order on the production host. Nothing here is live.
import { listStandIn } from "./list-stand";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect } from "vitest";
import { hostServices } from "../src";
import { haveLogo } from "./logo-in-hand-kit";
import { CLIENT, freshDb, host } from "./kit";
import { readSocialForm, socialFormRecords, writeSocialForm }
  from "../src/social-form";

const PRICES = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "sp-")),
  "prices.json");
// frozen test prices for the two content packages (4vf, 5ca)
fs.copyFileSync(path.join(__dirname, "..", "..", "signup", "tests",
  "fixtures", "prices.json"), PRICES);

/** A client with a sign-up order for the content package, its brief. */
export async function world(opts: { brief?: boolean; pay?: boolean;
<<<<<<< HEAD
  unasked?: boolean; deps?: Parameters<typeof host>[1] } = {}) {
||||||| merged common ancestors
  unasked?: boolean } = {}) {
=======
  unasked?: boolean; noLogo?: boolean } = {}) {
>>>>>>> origin/claude/w-fourth-join
  process.env["MARKETING_PRICES_FILE"] = PRICES;
  process.env["MARKETING_PAYMENTS"] = "1";
  const h = await host(await freshDb(), opts.deps);
  const s = await hostServices(h).signup();
  if (!opts.noLogo) await haveLogo(h);
  const store = h.ports.store, at = new Date().toISOString();
  await store.create("operator-own", "client-number", { client:
    "operator-own", n: 12, owner: CLIENT, at });
  await store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: false, createdAt: at });
  await store.create(CLIENT, "signup-account", { client: CLIENT,
    business: "Demo Bakery", email: "o@demo.example",
    mobile: "+971500000000", createdAt: at });
  const { giveRecommendation } = await import("../../signup/tests/kit");
  await giveRecommendation({ host: { ports: { store } } } as never, CLIENT);
  const c = await s.flow.choose(CLIENT, "standard",
    { start: "2026-12-20", days: 45 }, "organic-social");
  if (!c.ok) throw new Error(c.message);
  // the form's package names the price (4vf): package 1 here
  await s.book.saveOrder({ ...c.order, package: 1 });
  if (opts.brief !== false) await signBrief(h, c.job!);
  // 5bf: the client's answer to the language question, in the chat
  if (!opts.unasked) await answerLanguage(h, c.order.id, "English");
  if (opts.pay) await pay(h, s, c.order.id);
  return { h, s, order: c.order.id, job: c.job };
}

export async function answerLanguage(
  h: Awaited<ReturnType<typeof host>>, order: string, value: string,
  arabicVariety?: string) {
  await h.ports.store.transaction(CLIENT, async (tx) => {
    const at = "2026-12-20T08:00:00Z";
    const r = await tx.create(CLIENT, "intake-chat", {
      client: CLIENT, order, service: "organic-social", status: "open",
      scenario: null, turns: [], benchmarks: [], brief: {},
      floor: { language: { value, at } }, briefVersion: 0, uploads: [],
      study: null, ready: false, startedAt: at,
      ...(arabicVariety ? { arabicVariety } : {}) });
    if (!r.ok) throw new Error(r.message);
    return r;
  });
}

export async function signBrief(h: Awaited<ReturnType<typeof host>>,
  job: string) {
  const { loadFixture } = await import(
    "../../contract/tests/marketing-fixture");
  const f = loadFixture("client-brief");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  await h.ports.store.create(CLIENT, "document", { client: CLIENT,
    jobNumber: job, envelope: { ...base, client: CLIENT, version: 1,
      status: "signed-off", signOff: { by: "account-manager",
        date: "2026-12-20" }, clientApproval: { name: "Noor",
        role: "client-owner", date: "2026-12-20", proof: "chat" } },
    body: f["body"] } as never);
}

type Services = ReturnType<typeof hostServices>;
export type Svc = Awaited<ReturnType<Services["signup"]>>;
/** The order's form, which the till asks for (5dp), if none is filed;
 * true when this call filed it. */
export async function fileForm(h: Awaited<ReturnType<typeof host>>,
  order: string) {
  const records = socialFormRecords(h)!;
  if (await readSocialForm(records, CLIENT, order)) return false;
  const w = await writeSocialForm(records, CLIENT, order, { platforms: [
    { platform: "instagram", handle: "demo.bakery" }], goal: "enquiries",
  package: 1 } as never);
  expect(w).toMatchObject({ ok: true });
  return true;
}

export async function pay(h: Awaited<ReturnType<typeof host>>, s: Svc,
  order: string) {
  const stood = await fileForm(h, order);
  const back = await listStandIn(h, CLIENT, order, "organic-social");
  const asked = await s.flow.pay(CLIENT, order,
    { success: "/ok", cancel: "/no" });
  expect(asked.ok).toBe(true);
  const o = (await s.book.order(CLIENT, order))!;
  const input = s.pending.get(o.session!)!;
  const ev = s.callPending({ id: "evt-1", kind: "paid", session: o.session!,
    client: CLIENT, period: input.period, amount: input.amount,
    currency: "AED" });
  expect((await s.callback(ev.body, ev.signature)).ok).toBe(true);
  await back();
  // the stand-in is taken back: a test files its own, or none
  if (stood) await h.db.query("delete from host_kv where area = $1 and "
    + "key = $2", ["svc/social-form", `${CLIENT}/${order}`]);
}

