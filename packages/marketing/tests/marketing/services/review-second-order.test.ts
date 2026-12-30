// A chat handed to a person, and the same service bought again. The
// verdicts are scripted.
import { describe, expect, it } from "vitest";
import {
  marketingIntakeChat, marketingWatchAfter, type MarketingWatchVerdict,
} from "../../../src/marketing";
import { t9Rig } from "./t9-kit";
import {
  CLIENT, scriptedWith, verdicts, YES, opening,
} from "./intake-chat-kit";

const WORDS = "I have read it and this is my finding.";
const OK: MarketingWatchVerdict = { ok: true, lost: false, reason: "",
  words: WORDS };
const LOST: MarketingWatchVerdict = { ok: false, lost: true,
  reason: "the client says they are leaving", words: WORDS };
const ASK = "Where are you based?";

async function handedOver() {
  const r = await t9Rig({});
  const s = scriptedWith(false, () => ({ say: ASK }));
  const seq = [OK, LOST];
  const chat = marketingIntakeChat({ ports: r.ports,
    agent: opening(s.agent), reviewer: verdicts(YES).reviewer,
    watch: { read: async () => seq.shift() ?? OK,
      notify: async () => {} } });
  await chat.start({ client: CLIENT, order: "o1", service: "website" });
  const lost = await chat.reply(CLIENT, "Forget it, I am going.");
  if (!lost.ok) throw new Error(lost.message);
  const state = async () => {
    const x = await chat.state(CLIENT);
    if (!x.ok) throw new Error(x.message);
    return x.record;
  };
  const line = (await state()).turns[(await state()).safeRoad!.turn]!.text;
  const again = () => chat.start({ client: CLIENT, order: "o2",
    service: "website" });
  /** The watcher's pass, long past the time a person was given. */
  const answered = () => marketingWatchAfter({ store: r.ports.store,
    now: () => "2027-06-01T08:00:00.000Z" }, {
    watch: async () => OK,
    write: async () => ({ en: "We are still on it.",
      ar: "ما زلنا نعمل على طلبك." }) });
  const rows = async () => {
    const l = await r.ports.store.list(CLIENT, "alarm");
    if (!l.ok) throw new Error(l.message);
    return l.records.map((x) => x.record);
  };
  return { chat, state, line, again, answered, rows };
}

describe("a second order while a person has the chat", () => {
  it("shows the hand-over line and tells the person", async () => {
    const g = await handedOver();
    const out = await g.again();
    expect(out).toMatchObject({ ok: true, say: g.line });
    expect((await g.state()).safeRoad?.again?.order).toBe("o2");
    expect((await g.rows()).some((a) => a.closedAt === undefined
      && a.figures.includes("new order") && a.figures.includes("o2")))
      .toBe(true);
  });

  it("keeps the client's words and answers with the line", async () => {
    const g = await handedOver();
    await g.again();
    const out = await g.chat.reply(CLIENT, "We now fit bathrooms too.");
    expect(out).toMatchObject({ ok: true, say: g.line });
    const st = await g.state();
    expect(st.safeRoad?.again?.words.map((t) => t.text))
      .toEqual(["We now fit bathrooms too."]);
    expect(await g.chat.approve(CLIENT))
      .toMatchObject({ ok: false, code: "safe-road" });
  });

  it("gives the words to the new chat once a person answered", async () => {
    const g = await handedOver();
    await g.again();
    await g.chat.reply(CLIENT, "We now fit bathrooms too.");
    await g.answered();
    const st = await g.state();
    expect(st.safeRoad).toBeUndefined();
    expect(st.order).toBe("o2");
    expect(st.turns.at(-1)?.text).toBe("We now fit bathrooms too.");
    expect(await g.chat.reply(CLIENT, "In Sharjah."))
      .toMatchObject({ ok: true, say: ASK });
    expect((await g.rows()).filter((a) => a.closedAt === undefined
      && a.subject.startsWith("chat o1"))).toEqual([]);
  });

  it("opens at once where the person had already answered", async () => {
    const g = await handedOver();
    await g.answered();
    expect((await g.state()).safeRoad?.passed).toBeDefined();
    expect(await g.again()).toMatchObject({ ok: true });
    expect((await g.state()).safeRoad).toBeUndefined();
    expect(await g.chat.reply(CLIENT, "In Sharjah."))
      .toMatchObject({ ok: true, say: ASK });
  });
});
