// A read that failed is never taken for "nothing is kept": the step
// stops and says so, and what was saved stays as it was.
import { describe, expect, it } from "vitest";
import {
  marketingMessagesScripted, marketingOk, marketingRefuse, marketingSetup,
} from "../../../src/marketing";
import { marketingSetupRescope } from
  "../../../src/marketing/services/setup-scope";
import { marketingStudyOf } from
  "../../../src/marketing/services/intake-chat-study";
import { marketingSurveyAccounts } from
  "../../../src/marketing/services/survey-accounts";
import { marketingToolMessage } from
  "../../../src/marketing/services/toolhost-message";
import { CLIENT, storeDoc } from "./m2a-kit";
import { peopleRig } from "./people-kit";
import { t9Rig } from "./t9-kit";

/** The store, with every first read of one collection failing. */
function failing(store: any, collection: string) {
  const state = { left: 1 };
  const wrap = (s: any): any => ({ ...s,
    get: (c: string, k: string, key: string) =>
      k === collection && state.left-- > 0
        ? Promise.resolve(marketingRefuse("transaction-failed", "down"))
        : s.get(c, k, key),
    list: (c: string, k: string, f?: unknown) =>
      k === collection && state.left-- > 0
        ? Promise.resolve(marketingRefuse("transaction-failed", "down"))
        : s.list(c, k, f),
    ...(s.transaction ? { transaction: (c: string, step: any) =>
      s.transaction(c, (tx: any) => step(wrap(tx))) } : {}) });
  return wrap(store);
}

const kept = { client: "", files: [], website: "https://a.ae",
  socialLinks: [{ platform: "instagram", url: "https://instagram.com/a" }],
  notesData: "Answer whyUs: Baked daily\nOpen late",
  submittedAt: "2026-12-06T09:00:00Z" };

async function rigged() {
  const r = await peopleRig();
  const store = r.ports.store as any;
  const had = await store.get(r.client, "intake", r.client);
  const rec = { ...kept, client: r.client };
  const w = had.ok
    ? await store.replace(r.client, "intake", rec, had.version)
    : await store.create(r.client, "intake", rec);
  expect(w.ok).toBe(true);
  const read = async (k: string, key = r.client) => {
    const g = await store.get(r.client, k, key);
    return g.ok ? g.record : null;
  };
  const broken = (k: string) =>
    ({ ...(r.ports as any), store: failing(store, k) });
  return { ...r, store, read, broken };
}
type R = Awaited<ReturnType<typeof rigged>>;
const business = (r: R) => ({ session: r.owner, client: r.client,
  names: { en: "New", ar: "جديد" }, sector: "bakery", languages: ["en"],
  where: "Dubai" });

describe("a set-up step over a failed read", () => {
  it.each(["intake", "profile"])("keeps the %s", async (collection) => {
    const r = await rigged();
    const first = await marketingSetup(r.ports as any)
      .saveBusiness(business(r));
    expect(first.ok).toBe(true);
    const before = await r.read(collection);
    const o = await marketingSetup(r.broken(collection)).saveBusiness(
      { ...business(r), sector: "cafe", where: "Ajman" });
    expect(o).toMatchObject({ ok: false, code: "store-failed" });
    expect(await r.read(collection)).toEqual(before);
  });
  it("keeps the notes when the platforms are saved", async () => {
    const r = await rigged();
    const before = await r.read("intake");
    const o = await marketingSetup(r.broken("intake")).savePlatforms(
      { session: r.owner, client: r.client, platforms: [] });
    expect(o).toMatchObject({ ok: false });
    expect(await r.read("intake")).toEqual(before);
  });
  it.each([["saveChoices", { considerArabic: true }],
    ["saveSilence", { hours: 72 }]] as const)("keeps the settings (%s)",
    async (name, more) => {
      const r = await rigged();
      const set = marketingSetup(r.ports as any);
      await (set as any)[name]({ session: r.owner, client: r.client,
        ...more });
      const before = await r.read("settings");
      const o = await (marketingSetup(r.broken("settings")) as any)[name]({
        session: r.owner, client: r.client, ...more });
      expect(o).toMatchObject({ ok: false, code: "store-failed" });
      expect(await r.read("settings")).toEqual(before);
    });
});

describe("other work over a failed read", () => {
  it("keeps the intake when the study notes the website", async () => {
    const r = await rigged();
    const before = await r.read("intake");
    await marketingStudyOf(r.broken("intake"), r.client, "https://b.ae")
      .catch(() => undefined);
    expect(await r.read("intake")).toEqual(before);
  });
  it("leaves the scope when the intake cannot be read", async () => {
    const r = await rigged();
    const o = await marketingSetupRescope(failing(r.store, "intake"),
      r.client, "2026-12-01-31d");
    expect(o.ok).toBe(false);
  });
  it("leaves the standings of linked accounts", async () => {
    const r = await rigged();
    const o = await marketingSurveyAccounts(r.broken("linked-account"),
      r.client, "2026-12-07T09:00:00Z", []).then(() => "went on",
      () => "stopped");
    expect(o).toBe("stopped");
  });
  it("sends nothing when the send's record cannot be read", async () => {
    const r = await t9Rig();
    await storeDoc(r, "email-campaign", 1, "signed-off", { signOff: {
      by: "performance-lead", date: "2026-12-06" } });
    const m = marketingMessagesScripted();
    let sent = 0;
    const part = { ...m, send: (...a: Parameters<typeof m.send>) => {
      sent += 1; return m.send(...a); } };
    const env = { ports: { ...r.ports,
      store: failing(r.ports.store, "action") },
    flagger: { flagSend: async () => marketingOk({ flags: [] }) },
    run: { client: CLIENT, agent: "crm-email-specialist",
      task: { period: "2026-12-01-31d", agent: "crm-email-specialist" },
      step: {} }, opts: { parts: { messages: part } } };
    const o = await marketingToolMessage(env as never, { client: CLIENT,
      key: "send-key-0001", channel: "email", campaign: {
        artifact: "email-campaign", version: 1 }, audience: ["ana-1"],
      subject: "Hours", body: "Open until late." } as never);
    expect(JSON.stringify(o)).toContain("cannot be read");
    expect(sent).toBe(0);
  });
});
