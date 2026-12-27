// A held reply, raised by the support pass itself: the team's page shows
// the draft and the answers the code takes, and each does it once.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  marketingAnswerSupport, marketingFileSupport, marketingRowSeen,
} from "@payroll/marketing/marketing";
import {
  marketingMemoryChannel, marketingSendQueued,
} from "../../../packages/marketing/src/marketing/services/client-send";
import { CLIENT, m2aRig } from
  "../../../packages/marketing/tests/marketing/services/m2a-kit";
import { tryCounter } from
  "../../../packages/marketing/tests/marketing/try-counter-kit";
import TeamQueue from "../src/app/team/queue/page";
import { answerRow } from "../src/server/team/answer-row";

const state = vi.hoisted(() => ({ ports: null as any }));
const seat = { signer: { userId: "operator-u1", role: "operator" },
  client: null, reader: "operator" };
vi.mock("../src/server/host", () => ({
  kit: async () => ({ ports: state.ports }) }));
vi.mock("../src/server/owner/page", () => ({
  screenLang: async () => "en" }));
vi.mock("../src/server/team/access", async (real) => ({
  ...await real<object>(), requireTeam: async () => seat,
  personOf: () => ({ id: "u1" }) }));
vi.mock("../src/server/team/queue", () => ({
  teamQueue: async () => [], teamMove: async () => ({ ok: true }),
  teamRetryLaunch: async () => true }));

const EN = "Your refund of AED 900 is approved.";
const AR = "تمت الموافقة على الاسترداد.";

async function held() {
  const r = await m2aRig(), store = r.ports.store;
  const now = () => "2026-12-06T09:00:00.000Z";
  state.ports = { ...r.ports,
    clock: { now: async () => ({ ok: true, instant: now() }) } };
  const env = { limit: tryCounter(), store, now, fallbackClient: CLIENT };
  const f = await marketingFileSupport(env, { client: CLIENT,
    topic: "delivery", visitor: "v-1", lang: "en",
    email: "v@placeholder.example", message: "Where is my refund?" });
  if (!f.ok) throw new Error(f.message);
  await store.create(CLIENT, "client-number", { client: CLIENT, n: 7,
    owner: CLIENT, at: now() });
  await store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0007", strict: true, createdAt: now() } as never);
  const tick = async () => {
    for (let n = 0; n < 2; n += 1) {
      await marketingAnswerSupport(env,
        async () => ({ ok: true, settled: true, en: EN, ar: AR }));
    }
  };
  await tick();
  const row = async () => {
    const got = await store.list(CLIENT, "alarm",
      (a) => a.kind === "talk-held" && a.closedAt === undefined);
    return got.ok ? got.records.map((x) => x.record) : [];
  };
  const sent = async () => {
    const channel = marketingMemoryChannel();
    await marketingSendQueued(env as never, CLIENT, channel,
      async () => null);
    return channel.sent.filter((m) => m.reason === "support-reply")
      .map((m) => m.en);
  };
  const press = async (choice: string, more: object = {},
    seen?: string) => {
    // the newest row is the one the page shows last
    const a = (await row()).at(-1);
    const got = (await answerRow(seat as never, { client: CLIENT,
      subject: a!.subject, press: choice, words: "Checked it.",
      seen: seen ?? marketingRowSeen(a!), ...more }));
    return got.is;
  };
  return { tick, row, sent, press };
}

describe("a held reply on the team's page", () => {
  it("shows the draft and its answers, and no bare send", async () => {
    await held();
    const html = renderToStaticMarkup(await TeamQueue(
      { searchParams: Promise.resolve({}) }));
    for (const s of [EN, AR, 'value="send-draft"', 'value="change"',
      'value="own-reply"', 'value="do-not-send"', 'name="arabic"']) {
      expect(html).toContain(s);
    }
    expect(html).not.toContain('value="no-answer-needed"');
  });

  it("sends the draft once, pressed from two tabs", async () => {
    const x = await held();
    const seen = marketingRowSeen((await x.row())[0]!);
    expect(await x.press("send-draft", {}, seen)).toBe("ok");
    expect(await x.press("send-draft", {}, seen)).not.toBe("ok");
    await x.tick();
    await x.tick();
    expect(await x.sent()).toEqual([EN]);
    expect(await x.row()).toEqual([]);
  });

  it.each(["...", "false", '{"error":"x"}'])(
    "refuses words that say nothing (%s), and sends nothing", async (w) => {
      const x = await held();
      expect(await x.press("send-draft", { words: w })).toBe("refused");
      expect(await x.press("own-reply", { words: w, arabic: w }))
        .toBe("refused");
      await x.tick();
      expect(await x.sent()).toEqual([]);
      // the row still takes a real yes
      expect(await x.press("send-draft", { words: "" })).toBe("ok");
      await x.tick();
      expect(await x.sent()).toEqual([EN]);
    });

  it("an empty answer stored before never stops the pass", async () => {
    const x = await held();
    const [a] = await x.row();
    const got = await state.ports.store.get(CLIENT, "alarm",
      `talk-held/${a!.subject}`);
    await state.ports.store.replace(CLIENT, "alarm", { ...got.record,
      answer: { by: "account-manager", at: a!.raisedAt, kind: "action",
        words: "...", reply: { do: "send-draft",
          print: a!.draft!.print } } }, got.version);
    await x.tick();
    expect(await x.sent()).toEqual([]);
    expect((await x.row()).length).toBeGreaterThan(0);
  });

  it("sends the person's own reply in both languages", async () => {
    const x = await held();
    expect(await x.press("own-reply")).toBe("no-arabic");
    expect(await x.press("own-reply",
      { words: "It is in your account.", arabic: "هو في حسابك." }))
      .toBe("ok");
    await x.tick();
    expect(await x.sent()).toEqual(["It is in your account."]);
  });

  it("sends nothing on don't send, then takes no answer needed",
    async () => {
      const x = await held();
      expect(await x.press("do-not-send")).toBe("ok");
      await x.tick();
      expect(await x.sent()).toEqual([]);
      const html = renderToStaticMarkup(await TeamQueue(
        { searchParams: Promise.resolve({}) }));
      expect(html).toContain('value="no-answer-needed"');
      expect(await x.press("no-answer-needed")).toBe("ok");
      await x.tick();
      // nothing more is asked: every row of the matter is answered
      const rows = await x.row();
      expect(rows.length).toBeGreaterThan(0);
      expect(rows.every((r) => r.answer)).toBe(true);
      expect(await x.sent()).toEqual([]);
    });

  it("has the writer redo it: nothing is sent until a yes", async () => {
    const x = await held();
    expect(await x.press("change", { words: "Name the date." })).toBe("ok");
    await x.tick();
    expect(await x.sent()).toEqual([]);
    expect((await x.row()).length).toBeGreaterThan(0);
  });
});
