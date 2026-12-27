// A paid order's chat takes a client's message while it is made and for
// its days after delivery, on every service (LEDGER 4qp): the words go
// the checked reply road, under the order, to the Account Manager.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { marketingAnswerSupport } from "@payroll/marketing/marketing";
import { confirmed } from
  "../../../packages/marketing/tests/marketing/support-confirm-kit";
import { SERVICE_CHATS } from "../src/lib/service-chats";
import { elsewhereChat, openingChat, threadOf, threadSay }
  from "../src/server/data/mine-thread";
import { CHAT_DAYS_AFTER, openingService, ordersToAsk }
  from "../src/server/data/order-chat";
import { CLIENT, jobWorld, markPaid } from "./job-world";

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
const orders = new Map<string, string>();
const SERVICES = SERVICE_CHATS.filter((s) => s.launch && s.route)
  .map((s) => s.intake ?? s.id);
const DAY = 86_400_000;

beforeAll(async () => {
  w = await jobWorld();
  for (const [i, s] of SERVICES.entries()) {
    // a period of its own each: an order is named by its period
    const start = new Date(Date.now() + (90 + i * 60) * DAY)
      .toISOString().slice(0, 10);
    const got = await w.w.flow.choose(CLIENT, "lean",
      { start, days: 45 }, s);
    if (got.ok) orders.set(s, got.order.id);
  }
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

const reply = async (s: string) => {
  const t = await threadOf(w.owner, CLIENT, s);
  if (!t.ok) throw new Error(t.message);
  return t.value;
};

describe.each(SERVICES)("the chat of a %s order", (service) => {
  it("takes nothing before payment", async () => {
    expect(orders.has(service)).toBe(true);
    expect((await reply(service)).reply?.chat).not.toBe("order");
  });

  it("takes a message once paid, and keeps it in the thread", async () => {
    await markPaid(w.kit, orders.get(service)!);
    const id = orders.get(service)!;
    expect((await reply(service)).reply)
      .toMatchObject({ chat: "order", job: id });
    const words = `How far is my ${service} work?`;
    expect(await threadSay(w.owner, CLIENT, { chat: "order", job: id },
      words, service)).toMatchObject({ ok: true });
    const entries = (await reply(service)).entries;
    expect(entries.map((e) => e.text.en)).toContain(words);
    const filed = await w.kit.ports.store.list(CLIENT, "support-entry",
      (e) => e.order === id);
    expect(filed.ok && filed.records.map((r) => r.record))
      .toMatchObject([{ seat: "account-manager", signedIn: true,
        message: words }]);
  });
});

it("shows their words and the answer, never our own copy", async () => {
  process.env["SUPPORT_FORWARD_TO"] = "desk@agency.example";
  const id = orders.get("website")!;
  const words = "May I see the home page first?";
  expect(await threadSay(w.owner, CLIENT, { chat: "order", job: id },
    words, "website")).toMatchObject({ ok: true });
  delete process.env["SUPPORT_FORWARD_TO"];
  const all = await w.kit.ports.store.list(CLIENT, "client-message",
    (m) => m.reason === "support-forward");
  expect(all.ok && all.records.length).toBe(1);
  const entries = (await reply("website")).entries;
  expect(entries.find((e) => e.text.en === words))
    .toMatchObject({ from: "you", kind: "intake" });
  const sent = all.ok ? all.records[0]!.record.text.en : "";
  expect(entries.map((e) => e.text.en)).not.toContain(sent);
  expect(entries.map((e) => e.kind)).not.toContain("reminder");
});

it("opens Messages on the service that takes a reply", async () => {
  // the website order here is paid, so it opens on the website
  expect(await openingChat(w.owner, CLIENT)).toBe("website");
  const social = orders.get("organic-social")!;
  expect(await openingService(w.kit, w.owner, CLIENT, false))
    .toBe("website");
  await markPaid(w.kit, orders.get("website")!, false);
  await markPaid(w.kit, w.orderId, false);
  await markPaid(w.kit, orders.get("logo-identity")!, false);
  expect(social).toBeTruthy();
  expect(await openingChat(w.owner, CLIENT)).toBe("organic-social");
  await markPaid(w.kit, orders.get("website")!);
  await markPaid(w.kit, orders.get("logo-identity")!);
});

it("refuses another order than the one it is open for", async () => {
  expect(await threadSay(w.owner, CLIENT, { chat: "order",
    job: "not-mine" }, "Hello there, a question", SERVICES[0]!))
    .toMatchObject({ ok: false, code: "not-open" });
});

it("closes the days after the work was delivered", async () => {
  const id = orders.get("website")!, s = w.kit.ports.store;
  const job = await s.get(CLIENT, "job", w.job);
  if (!job.ok) throw new Error(job.message);
  const number = `${job.record.number.slice(0, -1)}9`;
  const made = await s.create(CLIENT, "job",
    { ...job.record, number, order: id });
  expect(made.ok ? "" : made.message).toBe("");
  const at = new Date().toISOString();
  const put = await s.create(CLIENT, "job-delivery", { client: CLIENT,
    jobNumber: number, version: 1, kind: "zip", host: "none-yet",
    name: "site.zip", stored: "z", sha256: "a".repeat(64), bytes: 1,
    files: [{ path: "index.html", bytes: 1 }], at } as never);
  expect(put.ok ? "" : put.message).toBe("");
  const open = (days: number) => ordersToAsk(w.kit, w.owner, CLIENT,
    "website", Date.parse(at) + days * DAY);
  expect(await open(CHAT_DAYS_AFTER - 1)).toContain(id);
  expect(await open(CHAT_DAYS_AFTER + 1)).not.toContain(id);
});

it("answers in the same chat what the Account Manager's seat drafts",
  async () => {
    const id = orders.get("search-optimisation")!;
    await threadSay(w.owner, CLIENT, { chat: "order", job: id },
      "Which pages do you start with?", "search-optimisation");
    const env = { store: w.kit.ports.store,
      now: () => new Date().toISOString() };
    const seats: string[] = [];
    await marketingAnswerSupport(env, async (a) => {
      seats.push(a.seat);
      return { ok: true, settled: true, en: "We start with your home page.",
        ar: "نبدأ بالصفحة الرئيسية." };
    });
    expect(seats).toContain("account-manager");
    await confirmed(env, CLIENT);
    const texts = (await reply("search-optimisation")).entries
      .map((e) => e.text.en);
    expect(texts).toContain("We start with your home page.");
    expect(texts).toContain("We have your message and will reply here.");
    expect(texts.join(" ")).not.toContain("by e-mail");
  });

it("a silent seat: one row, and it goes up", async () => {
  const id = orders.get("paid-social")!;
  await threadSay(w.owner, CLIENT, { chat: "order", job: id },
    "Is my ad running yet?", "paid-social");
  const start = Date.now();
  let hours = 0;
  const env = { store: w.kit.ports.store,
    now: () => new Date(start + hours * 3_600_000).toISOString() };
  const asked: string[] = [];
  for (; hours <= 48; hours += 1) {
    await marketingAnswerSupport(env, async (a) => {
      if (a.message.startsWith("Is my ad")) asked.push(a.seat);
      return { ok: false, message: "down" };
    });
  }
  const rows = await w.kit.ports.store.list(CLIENT, "alarm",
    (x) => x.kind === "talk-held" && x.closedAt === undefined);
  const mine = rows.ok ? rows.records.map((x) => x.record)
    .filter((x) => x.figures.includes("sp-")) : [];
  expect(asked.length).toBeGreaterThan(0);
  expect(mine).toMatchObject([{ owner: "account-manager",
    escalatedTo: "operations-manager" }]);
});

it("names both where a service has two open orders, and takes either",
  async () => {
    const start = new Date(Date.now() + 500 * DAY).toISOString()
      .slice(0, 10);
    const second = await w.w.flow.choose(CLIENT, "lean",
      { start, days: 45 }, "logo-identity");
    if (!second.ok) throw new Error("no second order");
    await markPaid(w.kit, second.order.id);
    const first = orders.get("logo-identity")!;
    const r = (await reply("logo-identity")).reply;
    expect(r?.chat === "order" && [...r.jobs].sort())
      .toEqual([first, second.order.id].sort());
    for (const job of [first, second.order.id]) {
      expect(await threadSay(w.owner, CLIENT, { chat: "order", job },
        `About ${job}`, "logo-identity")).toMatchObject({ ok: true });
    }
  });

it("offers the order to write about on a tab that takes none", async () => {
  expect(await elsewhereChat(w.owner, CLIENT, "website"))
    .toMatchObject({ service: { intake: "logo-identity" } });
});

it("takes each order's service from the order, never a default",
  async () => {
    const s = w.kit.ports.store;
    const id = orders.get("paid-social")!;
    const open = (service: string) => ordersToAsk(w.kit, w.owner, CLIENT,
      service);
    expect(await open("paid-social")).toContain(id);
    expect(await open("website")).not.toContain(id);
    const logo = orders.get("logo-identity")!;
    expect(await open("logo-identity")).toContain(logo);
    expect(await open("website")).not.toContain(logo);
    const had = await s.get(CLIENT, "signup-order", id);
    if (!had.ok) throw new Error(had.message);
    const { service: _s, ...unnamed } = had.record;
    await s.replace(CLIENT, "signup-order", unnamed as never, had.version);
    // no service on record: every tab takes it, none is guessed
    expect(await open("website")).toContain(id);
    expect(await open("paid-social")).toContain(id);
  });
