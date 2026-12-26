import { marketingClientLine, marketingClientLineHeld }
  from "@payroll/contract";
import { createCited } from
  "../../../packages/marketing/tests/marketing/services/inputs-kit";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { marketingMemoryChannel, marketingSendQueued }
  from "@payroll/marketing/marketing";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import { pushChannel, runNotifyWatch, tellerOf, watchClient }
  from "../src/server/notify-hooks";
import { doublePort } from "../src/server/notify-port";
import { notifyStore, subId, type WebSub }
  from "../src/server/notify-store";
import { CLIENT, jobWorld } from "./job-world";
import { seedPreviews } from "./concept-seed";

// LEDGER 4qu, 4rg, 4rm: notifications fire from the flow and the
// scheduler's channel, over the real stores, never from a screen.
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => { w = await jobWorld(); }, 120_000);
afterAll(async () => { await w?.kit.close(); });

const DAY = new Date("2026-12-20T08:00:00Z");
const sub = (client: string, n: number, lang: "en" | "ar" = "en"):
WebSub => ({ id: subId(client, `https://push.test/${n}`), client,
  user: "u", lang, createdAt: DAY.toISOString(), kind: "web",
  endpoint: `https://push.test/${n}`,
  keys: { p256dh: "p".repeat(20), auth: "a".repeat(20) } });
const world = async () => {
  const store = notifyStore(), port = doublePort();
  await store.addSub(sub(CLIENT, 1)); await store.addSub(sub(CLIENT, 2, "ar"));
  await store.addSub(sub("other-client", 3));
  const d = { store, port, base: "/marketing", now: () => DAY };
  return { store, port, d, tell: tellerOf(d) };
};

async function queue(id: string, reason: string, job?: string) {
  const r = await w.kit.ports.store.create(CLIENT, "client-message", {
    id, client: CLIENT, ...(job ? { jobNumber: job } : {}),
    direction: "out", state: "queued", reason,
    text: { en: "Hello", ar: "مرحباً" }, at: DAY.toISOString() } as never);
  if (!r.ok) throw new Error(r.message);
}
const env = () => ({ store: w.kit.ports.store, notify: w.kit.ports.notify,
  now: () => DAY.toISOString() }) as never;

describe("the scheduler's channel tells the devices", () => {
  const reasons: [string, string][] = [["delivery", "site-delivered"],
    ["client-reminder", "reminder"], ["reminder-30", "reminder"],
    ["ask-issue", "issue-asked"], ["site-live", "site-live"],
    ["order-closed", "new-message"]];
  it("each queued message, once, in each device's language", async () => {
    const x = await world();
    const mail = marketingMemoryChannel();
    for (const [i, [reason]] of reasons.entries()) {
      await queue(`hk-${i}`, reason);
    }
    const ch = pushChannel(mail, x.tell);
    const emailOf = async () => "owner@kestrel.example";
    const a = await marketingSendQueued(env(), CLIENT, ch, emailOf);
    expect(a.ok && a.sent).toHaveLength(6);
    expect(mail.sent).toHaveLength(6);
    const kinds = x.port.sent.filter((s) => s.to.endsWith("/1"))
      .map((s) => s.payload.kind);
    expect(kinds).toEqual(reasons.map((r) => r[1]));
    const ar = x.port.sent.find((s) => s.to.endsWith("/2"))!.payload;
    // the title is Arabic, unless its line is held in English until its
    // Arabic passes the gate (4wa): then both languages read the English
    const held = marketingClientLineHeld("notices.siteDeliveredTitle");
    if (held) expect(ar.title).toBe(marketingClientLine(
      "notices.siteDeliveredTitle").en);
    else expect(ar.title).toMatch(/[\u0600-\u06FF]/);
    expect(x.port.sent.some((s) => s.to.endsWith("/3"))).toBe(false);
    // a second run hands nothing on and tells nothing twice
    const n = x.port.sent.length;
    await marketingSendQueued(env(), CLIENT, ch, emailOf);
    expect(x.port.sent).toHaveLength(n);
    expect((await x.store.inboxOf(CLIENT, 50))).toHaveLength(6);
  });
  it("a message that could not be sent tells no one", async () => {
    const x = await world();
    await queue("hk-fail", "delivery");
    const ch = pushChannel(marketingMemoryChannel(() => "no mail"),
      x.tell);
    await marketingSendQueued(env(), CLIENT, ch,
      async () => "owner@kestrel.example");
    expect(x.port.sent).toEqual([]);
  });
  it("a push that throws never fails the message", async () => {
    const mail = marketingMemoryChannel();
    const ch = pushChannel(mail, async () => { throw new Error("x"); });
    expect(await ch.send({ id: "m", client: CLIENT, to: "a@x.test",
      subject: "s", en: "e", ar: "a", reason: "delivery" }))
      .toEqual({ ok: true, delivered: true });
  });
});

describe("the flow watcher tells of what is new", () => {
  it("concepts ready, once for each set, with the job's link",
    async () => {
      const x = await world();
      await seedPreviews(w.kit, w.job, 61);
      await watchClient(w.kit.ports.store, x.tell, CLIENT);
      await watchClient(w.kit.ports.store, x.tell, CLIENT);
      const ready = () => x.port.sent.filter((s) => s.to.endsWith("/1")
        && (s.payload as { kind?: string }).kind === "concepts-ready");
      const en = ready();
      expect(en).toHaveLength(1);
      expect(en[0]!.payload).toMatchObject({ kind: "concepts-ready",
        url: `/marketing/client/job/${w.job}/concepts` });
      await seedPreviews(w.kit, w.job, 62); // a new set
      await watchClient(w.kit.ports.store, x.tell, CLIENT);
      expect(ready()).toHaveLength(2);
    });
  it("a question waiting, when a signed brief has an unanswered one",
    async () => {
      const x = await world();
      const f = loadFixture("client-brief");
      const base = f["envelope"] as Record<string, unknown>;
      const r = await createCited(w.kit.ports.store, CLIENT, {
        client: CLIENT, jobNumber: w.job, envelope: { ...base,
          client: CLIENT, version: 71 },
        body: f["body"] } as never);
      expect(r.ok ? "" : r.message).toBe("");
      await watchClient(w.kit.ports.store, x.tell, CLIENT);
      const q = x.port.sent.filter((s) => s.payload.kind
        === "question-waiting" && s.to.endsWith("/1"));
      expect(q).toHaveLength(1);
      await watchClient(w.kit.ports.store, x.tell, CLIENT);
      expect(x.port.sent.filter((s) => s.payload.kind
        === "question-waiting" && s.to.endsWith("/1"))).toHaveLength(1);
    });
  it("one run over every client counts what it told", async () => {
    const x = await world();
    const out = await runNotifyWatch({ ...x.d, ops: w.kit.ports.store,
      clients: async () => [CLIENT] });
    expect(out.told).toBeGreaterThan(0);
    expect(out.released).toBe(0);
  });
});

describe("the runner's reading of an intake's answers", () => {
  it("is the app's own (parseNotes)", async () => {
    const { parseNotes } = await import("../src/server/data/mine-notes");
    const { answersIn } = await import("../src/server/notify-hooks");
    const text = "Where: Dubai\nAnswer a.b: yes\nfree\nAnswer c: \nmore";
    expect(answersIn(text)).toEqual(parseNotes(text).answers);
  });
});
