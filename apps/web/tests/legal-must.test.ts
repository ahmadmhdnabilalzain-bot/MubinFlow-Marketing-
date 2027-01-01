// A legal must the order needs (5dq): payment stays shut until it is in
// hand. "We have none" is an answer, not the thing: the line stays open,
// our team gets one row before payment, the chat page names what is still
// needed, and the licence itself or the team's "settled: ..." closes it.
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { marketingChatKey } from "@payroll/contract";
import {
  marketingAskAnswer, marketingAsks, marketingMemoryHost,
  MARKETING_NO_LIST_SHOWN, type MarketingIntakeAgent,
} from "@payroll/marketing/marketing";
import { PERMIT } from
  "../../../packages/marketing/tests/marketing/services/true-answers";
import { CLIENT, jobWorld } from "./job-world";
import { chatAct, chatView } from "../src/server/chat-run";
import { chatStandIn } from "../src/server/chat-standin";
import { threadOf } from "../src/server/data/mine-thread";
import { STORY } from
  "../../../packages/marketing/tests/marketing/services/intake-chat-kit";

const WORDS = `${STORY} Yes to all of these. https://example.com/`;
const GIVEN = "DED licence 4432, expires 2027";
type Lines = Record<string, string | null>;
/** The attached logo, as the seat records it: the till asks for one. */
const BRAND = { kind: "existing", confirmedByClient: true,
  logo: { file: ["logo.svg"], from: "client-upload" },
  colours: [{ hex: "0E3A53", from: "client-upload" }],
  fonts: [], tone: [] };
type Ports = Parameters<typeof chatAct>[0];

/** The stand-in, with these lines answered so; null: left unanswered.
 * `lines` is read at each turn, so a later answer can differ. */
function people(lines: Lines) {
  const s = chatStandIn({ MARKETING_CHAT_STANDIN: "1",
    MARKETING_DEV_SIGNIN: "1" })!;
  const agent: MarketingIntakeAgent = async (i) => {
    const t = await s.agent(i) as { floor?: { field: string;
      value: string }[]; brandSource?: unknown };
    return { ...t, ...(t.brandSource ? { brandSource: BRAND } : {}),
      floor: t.floor?.flatMap((f) => {
      if (!(f.field in lines)) return [f];
      const value = lines[f.field];
      return value == null ? [] : [{ ...f, value }];
    }) } as never;
  };
  return { agent, reviewer: s.reviewer };
}

async function talk(lines: Lines, ports: Ports = marketingMemoryHost({
  start: "2026-12-16T09:00:00.000Z" }).ports, order = "o-1",
client = "demo-bakery", until?: "permit") {
  const at = { client, service: "website" };
  const who = people(lines);
  await chatAct(ports, who, { kind: "start", order, ...at });
  const say = (text: string) =>
    chatAct(ports, who, { kind: "reply", ...at, text });
  await say(WORDS);
  // words alone never close the logo line: the file is attached
  await chatAct(ports, who, { kind: "upload", ...at, text: "Our logo.",
    files: [{ name: "logo.svg", bytes: new TextEncoder().encode(
      "<svg xmlns='http://www.w3.org/2000/svg'/>") }] });
  const view = () => chatView(ports, client, at.service);
  const kept = async () => {
    const had = await ports.store.get(client, "intake-chat",
      marketingChatKey(client, "website"));
    if (!had.ok) throw new Error(had.message);
    return had.record;
  };
  // one question a turn: yes to each consent as it is asked
  const agree = async () => {
    for (let n = 0; n < 4; n += 1) {
      if ((await view())?.ready) break;
      if (until && (await kept()).permitAsked !== undefined) break;
      await say("Yes.");
    }
  };
  await agree();
  const confirm = () => chatAct(ports, who, { kind: "confirm", ...at,
    text: "Confirmed", shown: MARKETING_NO_LIST_SHOWN });
  return { say, agree, confirm, view, kept,
    ready: async () => (await view())?.ready };
}

/** A real order on which the client says this of the licence. */
async function real(licence: string | null, more: Lines = {},
  until?: "permit") {
  // each case its own records: the host is kept for the process
  const kept = (globalThis as { __mubin?: { config?: unknown; kit?:
    Promise<{ close(): Promise<void> }> | undefined } }).__mubin;
  if (kept?.kit) await (await kept.kit).close();
  if (kept) {
    delete kept.kit;
    delete kept.config;
  }
  const w = await jobWorld({ before: true });
  // the permit is in hand: its own row is not what these cases are about
  const lines: Lines = { licence, permits: PERMIT, ...more };
  const t = await talk(lines, w.kit.ports, w.orderId, CLIENT, until);
  const rows = async () => (await marketingAsks(w.kit.ports.store, CLIENT))
    .filter((x) => x.words.includes("licence"));
  const pay = async () => (await w.w.flow.pay(CLIENT, w.orderId,
    { success: "/ok", cancel: "/no" })).ok;
  /** How often the chat page's still-needed list names the licence. */
  const named = async () => {
    const seen = await threadOf(w.owner, CLIENT, "website");
    if (!seen.ok) throw new Error(seen.message);
    return seen.value.intake!.need
      .filter((x) => x.line === "licence").length;
  };
  return { ...t, w, lines, rows, pay, named };
}

/** The chat as the earlier road left it: confirmed, the licence closed
 * on "none" and read whole. */
async function leftOnNone(t: Awaited<ReturnType<typeof real>>) {
  const store = t.w.kit.ports.store;
  const key = marketingChatKey(CLIENT, "website");
  const had = await store.get(CLIENT, "intake-chat", key);
  if (!had.ok) throw new Error(had.message);
  const st = had.record;
  const line = { ...st.floor["licence"]!, value: "We have none." };
  const mark = `licence:${createHash("sha256").update(JSON.stringify(
    [line.value, line.said ?? ""])).digest("hex")}`;
  const w = await store.replace(CLIENT, "intake-chat", { ...st,
    floor: { ...st.floor, licence: line },
    review: { ...st.review!, whole: [...st.review!.whole!, mark] } },
  had.version);
  expect(w).toMatchObject({ ok: true });
}

/** Shut, one row before payment under the order, named on the page. */
async function held(t: Awaited<ReturnType<typeof real>>) {
  expect(await t.ready()).toBeFalsy();
  expect(await t.confirm()).toMatchObject({ ok: false });
  expect(await t.pay()).toBe(false);
  expect(await t.rows()).toMatchObject([{ job: t.w.job }]);
  expect(await t.named()).toBe(1);
}

const NONES = ["None.", "We have none yet.", "We don't have one.",
  "لا يوجد", "ما عندنا رخصة"];

describe("a legal must of the order", () => {
  it("the licence unanswered, asked twice over: payment stays shut",
    async () => {
      const t = await real(null);
      for (const word of ["Yes.", "Yes."]) await t.say(word);
      expect(await t.ready()).toBe(false);
      expect(await t.confirm()).toMatchObject({ ok: false });
      expect(await t.pay()).toBe(false);
    }, 240_000);

  it("a permit holds nothing: asked again after one unclear answer, "
    + "one team row after two, marked when the number comes", async () => {
    const t = await real(GIVEN, { permits: null }, "permit");
    const rows = async () => (await marketingAsks(t.w.kit.ports.store,
      CLIENT)).filter((x) => x.words.includes("permit number"));
    const asked = async () => (await t.kept()).turns
      .filter((x) => x.from === "agent" && /permit/i.test(x.text)).length;
    expect(await asked()).toBe(1);
    await t.say("Maybe.");
    expect(await t.ready()).toBe(false);
    expect(await t.confirm()).toMatchObject({ ok: false });
    expect(await t.pay()).toBe(false);
    expect(await asked()).toBe(2);
    expect(await rows()).toEqual([]);
    await t.say("Not sure about that.");
    expect(await t.ready()).toBe(true);
    const [row, ...others] = await rows();
    expect(others).toEqual([]);
    expect(row!.words).toMatch(/We asked: ".*permit.*\?.*"/is);
    expect(row!.words).toContain("Maybe.");
    expect(row!.words).toContain("Not sure about that.");
    expect(await t.confirm()).toMatchObject({ ok: true });
    expect(await t.pay()).toBe(true);
    t.lines["permits"] = PERMIT;
    await chatAct(t.w.kit.ports, people(t.lines), { kind: "reopen",
      client: CLIENT, service: "website", text: PERMIT });
    await t.say(`Here it is: ${PERMIT}`);
    // closed: no open row, and the one row says why
    expect(await rows()).toEqual([]);
    const all = await t.w.kit.ports.store.list(CLIENT, "task",
      (x) => x.todo.includes("Permit question"));
    expect(all.ok && all.records.map((r) => r.record)).toMatchObject([{
      state: "done", todo: expect.stringContaining(
        "A permit number was given since.") }]);
  }, 240_000);

  it.each(NONES)("answered %s, then gives it: paid only then",
    async (none) => {
      const t = await real(none);
      await held(t);
      t.lines["licence"] = GIVEN;
      await t.say(`Here it is: ${GIVEN}`);
      await t.agree();
      expect(await t.ready()).toBe(true);
      expect(await t.rows()).toEqual([]);
      expect(await t.confirm()).toMatchObject({ ok: true });
      expect(await t.pay()).toBe(true);
    }, 240_000);

  it.each(NONES)("answered %s, and our team settles it", async (none) => {
    const t = await real(none);
    await held(t);
    const [row] = await t.rows();
    expect(await marketingAskAnswer(t.w.kit.ports.store, CLIENT, row!.id,
      "settled: this business needs none, it trades as a freelancer"))
      .toBe(true);
    // they say no more of it, so the seat records it no more: a line
    // given again from newer words would end the ruling
    t.lines["licence"] = null;
    // the stand-in takes their story from words of their own
    await t.say(WORDS);
    await t.agree();
    expect(await t.ready()).toBe(true);
    expect(await t.confirm()).toMatchObject({ ok: true });
    expect(await t.pay()).toBe(true);
    expect(await t.named()).toBe(0);
  }, 240_000);

  it("confirmed on \"none\" and not paid: the pay call is shut",
    async () => {
      const t = await real(GIVEN);
      expect(await t.confirm()).toMatchObject({ ok: true });
      await leftOnNone(t);
      expect(await t.w.w.flow.pay(CLIENT, t.w.orderId,
        { success: "/ok", cancel: "/no" })).toMatchObject({ ok: false,
        message: expect.stringMatching(/trade licence/i) });
      // the way out: they open their answers again and give it
      await chatAct(t.w.kit.ports, people(t.lines), { kind: "reopen",
        client: CLIENT, service: "website", text: "our licence" });
      await t.say(`Here it is: ${GIVEN}`);
      await t.agree();
      expect(await t.confirm()).toMatchObject({ ok: true });
      expect(await t.pay()).toBe(true);
    }, 240_000);

  it.each(["No. 4432, issued by DED, none expired",
    "DED 4432, expires 2027"])("%s is a licence: no row", async (value) => {
    const t = await talk({ licence: value });
    expect(await t.confirm()).toMatchObject({ ok: true });
  });
});
