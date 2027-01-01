// An approved chat not yet paid, on the client's own page: a reply box,
// what they type kept as words, and no "Send my answers" beside Approve.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { MarketingIntakeChatState } from "@payroll/contract";
import records from
  "../../../packages/marketing/tests/fixtures/main-records.json";
import en from "../src/messages/en.json";
import { html } from "./home-orders-kit";
import { CLIENT, jobWorld } from "./job-world";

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
import Page from "../src/app/client/chat/page";
import { setChatPeople } from "../src/server/chat";
import { threadOf, threadSay } from "../src/server/data/mine-thread";

const KEY = CLIENT;

beforeAll(async () => {
  // a stand-in seat: nothing is called and nothing is paid
  setChatPeople({ agent: async () => ({ say: "Which Saturday hours?" }),
    reviewer: async () => ({ enough: true, gaps: [] }),
    watch: { read: async () => ({ ok: true }),
      notify: async () => undefined } as never });
  w = await jobWorld({ brief: false });
  const raw = (records as any)["website"];
  const st = MarketingIntakeChatState.parse({ ...raw, client: CLIENT,
    status: "confirmed", review: undefined });
  const store = w.kit.ports.store;
  const now = await store.get(CLIENT, "intake-chat", KEY);
  const put = now.ok
    ? await store.replace(CLIENT, "intake-chat", st, now.version)
    : await store.create(CLIENT, "intake-chat", st);
  if (!put.ok) throw new Error(put.message);
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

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
