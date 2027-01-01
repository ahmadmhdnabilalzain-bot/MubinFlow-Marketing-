// An approved chat not yet paid, on the client's own page: a reply box,
// what they type kept as words, and no "Send my answers" beside Approve.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { MarketingIntakeChatState } from "@payroll/contract";
import records from
  "../../../packages/marketing/tests/fixtures/main-records.json";
import en from "../src/messages/en.json";
import { html } from "./home-orders-kit";
import { CLIENT, jobWorld, markPaid } from "./job-world";

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
vi.mock("next-intl/server", async () => {
  const m = (await import("./home-orders-kit")).nextIntl();
  return { ...m, getTranslations: async (ns: string) => {
    const t = await m.getTranslations(ns);
    const dig = (k: string) => `${ns}.${k}`.split(".").reduce<any>(
      (a, p) => a?.[p], en);
    return Object.assign(t, { raw: dig });
  } };
});
vi.mock("../src/server/seat", async (all) => ({
  ...await all<object>(), requireClientPerson: async () => w.owner }));
vi.mock("next/navigation", async (all) => ({ ...await all<object>(),
  redirect: (to: string) => { throw new Error(`to ${to}`); } }));
import Page from "../src/app/client/chat/page";
import { confirmChat } from "../src/app/client/chat/actions";
import { marketingAsks } from "@payroll/marketing/marketing";
import { gateChat, ready } from
  "../../../packages/marketing/tests/marketing/services/intake-gate-kit";
import { marketingOwedOnce } from
  "../../../packages/marketing/src/marketing/services/intake-recheck";
import { setChatPeople } from "../src/server/chat";
import { threadOf, threadSay } from "../src/server/data/mine-thread";

const KEY = CLIENT;

beforeAll(async () => {
  // a stand-in seat: nothing is called and nothing is paid
  setChatPeople({ agent: async () => ({ say: "Which Saturday hours?" }),
    reviewer: async (i) => ({ enough: true, gaps: [],
      lines: (i.lines ?? []).map((l) => ({ field: l.field, whole: true,
        proven: "yes" as const })) }),
    watch: { read: async () => ({ ok: true }),
      notify: async () => undefined } as never });
  w = await jobWorld({ brief: false });
  await approved();
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

/** Main's approved website brief, on an order not yet paid. */
async function approved(o: Record<string, unknown> = {}) {
  const raw = (records as any)["website"];
  const st = MarketingIntakeChatState.parse({ ...raw, client: CLIENT,
    status: "confirmed", review: undefined, ...o });
  await keep(st);
}
/** A whole brief the chat itself approved, copied to this order. */
async function wholeApproved(status: string) {
  const c = await gateChat();
  await c.say("Permit 88. Licence DED 4432.",
    ready({ licence: "DED 4432", permits: "Permit 88" }));
  expect(await c.opens()).toBe(true);
  await keep(MarketingIntakeChatState.parse({ ...await c.record(),
    client: CLIENT, status }));
  // nothing is owed: this is a second yes, not a first
  expect(marketingOwedOnce(await record())).toBe(false);
}
async function keep(st: MarketingIntakeChatState) {
  const store = w.kit.ports.store;
  const now = await store.get(CLIENT, "intake-chat", KEY);
  const put = now.ok
    ? await store.replace(CLIENT, "intake-chat", st, now.version)
    : await store.create(CLIENT, "intake-chat", st);
  if (!put.ok) throw new Error(put.message);
}
const record = async () => {
  const r = await w.kit.ports.store.get(CLIENT, "intake-chat", KEY);
  if (!r.ok) throw new Error(r.message);
  return r.record;
};
const theirs = async () => (await record()).turns
  .filter((x) => x.from === "client").map((x) => x.text).join("\n");
/** The confirm box, pressed: where it sends the client. */
async function box(words: string) {
  const f = new FormData();
  f.set("text", words);
  f.set("list", (await record()).deliverables!.sha256);
  return confirmChat(f).catch((e: Error) => e.message);
}

const LONG = "Thank you for all of that. Before you pay we still "
  + "need to hear about one more thing: who may we quote?";

const page = async () => html(await Page(
  { searchParams: Promise.resolve({ service: "website" }) }));

describe("an approved chat that still owes one press", () => {
  it("offers Approve and a reply box, and no hand-over", async () => {
    const at = await page();
    expect(at).toContain('data-testid="approve-once"');
    expect(at).toContain(en.me.thread.say);
    expect(at).not.toContain('data-testid="hand-over"');
  });
  it("keeps a typed change as their words", async () => {
    const t = await threadOf(w.owner, CLIENT, "website");
    expect(t.ok && t.value.reply).toEqual({ chat: "intake", job: null });
    const words = "Please add our Saturday hours.";
    expect(await threadSay(w.owner, CLIENT,
      { chat: "intake" }, words, "website"))
      .toMatchObject({ ok: true });
    const r = await w.kit.ports.store.get(CLIENT, "intake-chat", KEY);
    expect(r.ok && r.record.turns.filter((x) => x.from === "client")
      .map((x) => x.text).join("\n")).toContain(words);
  });
});

describe("the list of what is still needed", () => {
  it("names the line, never with the seat's whole message", async () => {
    const store = w.kit.ports.store;
    const now = await store.get(CLIENT, "intake-chat", KEY);
    if (!now.ok) throw new Error(now.message);
    const put = await store.replace(CLIENT, "intake-chat",
      { ...now.record, status: "open", turns: [{ from: "client",
        text: "later", at: "2026-12-07T09:00:00.000Z" }], musts: { proof: {
        question: LONG, words: "later", said: "0" } } }, now.version);
    if (!put.ok) throw new Error(put.message);
    const at = await page();
    expect(at).toContain('data-testid="still-needed"');
    expect(at).not.toContain("who may we quote?</li>");
  });
});

describe("words typed in the confirm box of a stale page", () => {
  it("are kept and reopen an unpaid brief", async () => {
    await approved();
    expect(await box("also add Saturday")).toContain("r=ok");
    expect(await theirs()).toContain("also add Saturday");
    expect((await record()).status).toBe("open");
  });
  it.each(["confirmed", "handed-over"])(
    "a second bare yes on a %s brief is answered yes", async (status) => {
      await wholeApproved(status);
      expect(await box("yes")).toContain("r=ok");
      // a yes on one not yet handed over completes it
      expect((await record()).status).toBe("handed-over");
    });
});

describe("our own notes in the record", () => {
  it("are on no client page, in the thread or the chat", async () => {
    await approved();
    await box("Please add parking.");
    expect(await theirs()).toContain("[the client reopened");
    expect(await page()).not.toContain("[the client");
    const t = await threadOf(w.owner, CLIENT, "website");
    expect(t.ok && t.value.entries.map((e) => e.text.en).join())
      .not.toContain("[the client");
    const shown = await (await import("../src/server/chat"))
      .viewChat(CLIENT, "website");
    expect(JSON.stringify(shown)).not.toContain("[the client");
  });
});

describe("a repeat buyer", () => {
  it("has words under an unpaid brief go to that brief, even with an "
    + "older paid order's chat open", async () => {
    await approved();
    await markPaid(w.kit, w.orderId);
    const t = await threadOf(w.owner, CLIENT, "website");
    expect(t.ok && t.value.reply?.chat).toBe("intake");
    expect(await threadSay(w.owner, CLIENT,
      { chat: "order", job: w.orderId }, "New opening hours.", "website"))
      .toMatchObject({ ok: true });
    expect(await theirs()).toContain("New opening hours.");
  });
  it("keeps words typed in a stale box after paying", async () => {
    await approved({ order: w.orderId });
    expect(await box("Also our parking.")).toContain("r=ok");
    expect(await theirs()).toContain("Also our parking.");
    expect((await marketingAsks(w.kit.ports.store, CLIENT))
      .filter((a) => a.words.includes("after paying"))).toHaveLength(1);
  });
  it("keeps words from the brief's reply box left open past paying",
    async () => {
      await approved({ order: w.orderId });
      await markPaid(w.kit, w.orderId);
      const t = await threadOf(w.owner, CLIENT, "website");
      expect(t.ok && t.value.reply?.chat).not.toBe("intake");
      expect(await threadSay(w.owner, CLIENT, { chat: "intake" },
        "Add our parking.", "website")).toMatchObject({ ok: true });
      expect(await theirs()).toContain("Add our parking.");
    });
});
