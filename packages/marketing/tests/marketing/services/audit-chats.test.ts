// Audit of the chats of the scope: a concept the five minutes locked
// stays (LEDGER 4rn), a said-back line still stands after a question,
// and a slow intake reply never writes over a newer record.
import { describe, expect, it } from "vitest";
import {
  marketingConceptChat,
  type MarketingConceptAgentTurn,
  marketingMemoryStore,
} from "../../../src/marketing";
import {
  marketingComboChat, type ComboAgentTurn, type ComboRecord,
} from "../../../src/marketing/services/combo-chat";
import {
  BRAND_NONE, BRIEF, CLIENT, GUARD, NEW_FLOOR, chatRig,
} from "./intake-chat-kit";
import { C, world } from "../zip-kit";

let tick = 0;
const clock = { now: async () => ({ ok: true as const,
  instant: new Date(Date.UTC(2026, 11, 20, 9, 0, tick++)).toISOString() }) };
const me = { kind: "client" as const, id: "noor" };
const CONCEPTS = [
  { id: "council-1", headline: "Arabic first", idea: "RTL", set: 1 as const },
  { id: "council-3", headline: "Approved.", idea: "a ledger",
    set: 1 as const }];
const CHANGE = "make the headline warmer";

describe("concept chat after the pick is locked", () => {
  it("files no change to another concept", async () => {
    const w = await world();
    const turn: MarketingConceptAgentTurn = { say: `Approved. is closest: `
      + `${CHANGE}. Shall I go ahead?`,
    request: { concept: "council-3", change: CHANGE } };
    const chat = marketingConceptChat({ tries: 1,
      ports: { store: w.store, clock: clock as never },
      agent: async () => turn });
    const r = await chat.reply(C, w.job, "warmer", me,
      { concepts: CONCEPTS, setsMade: 1, lockedTo: "council-1" });
    expect(r).toMatchObject({ ok: false, code: "agent-refused" });
  });
});

describe("combined-order chat", () => {
  it("a yes after a question still confirms what was said back", async () => {
    const all = new Map<string, unknown>();
    const records = {
      get: async <T>(c: string, k: string) =>
        structuredClone(all.get(`${c}|${k}`)) as T | undefined,
      put: async (c: string, k: string, v: unknown) => {
        all.set(`${c}|${k}`, structuredClone(v));
      } };
    const combo: ComboRecord = { id: "c1", client: "demo-bakery",
      orders: { logo: "o-l", website: "o-w" }, changes: [],
      openedAt: "2026-12-20T09:00:00.000Z" };
    await records.put("combo-order", "demo-bakery/c1", combo);
    const turns: ComboAgentTurn[] = [
      { say: "Arabic first, for both. Shall I go ahead?",
        concept: "council-1" },
      { say: "Yes, it covers the logo and the site. Happy with it?" },
      { say: "Done.", confirmed: true }];
    const chat = marketingComboChat({ records, tries: 1,
      ports: { store: marketingMemoryStore(), clock: clock as never },
      agent: async () => turns.shift()! });
    const say = (w: string) => chat.reply("demo-bakery", "c1", w, me,
      { concepts: CONCEPTS, limits: { logo: 2, website: 2 } });
    await say("the first");
    await say("does it cover both?");
    expect(await say("yes")).toMatchObject({ ok: true, filed: "concept" });
  });
});

describe("intake chat with two calls at once", () => {
  it("a slow reply does not undo the client's approval", async () => {
    const list = `We deliver: ${GUARD.deliverables.join(", ")}.`;
    const done = () => ({ say: list, floor: NEW_FLOOR, brief: BRIEF,
      brandSource: BRAND_NONE, ...GUARD, ready: true });
    let release = () => {};
    const gate = new Promise<void>((ok) => { release = ok; });
    const slow = (async () => { await gate;
      return { say: "Noted. Anything else?" }; }) as never;
    const rig = await chatRig([() => ({ say: "Hi" }), done, slow]);
    await rig.chat.start({ client: CLIENT, order: "o-1",
      service: "website" });
    await rig.chat.reply(CLIENT, "everything");
    const late = rig.chat.reply(CLIENT, "one more thing");
    await new Promise((ok) => setTimeout(ok, 20));
    expect(await rig.chat.confirm(CLIENT, "Confirmed"))
      .toMatchObject({ ok: true });
    release();
    expect(await late).toMatchObject({ ok: false, code: "changed" });
    const held: any = await rig.chat.state(CLIENT);
    expect(held.record.status).toBe("confirmed");
  });
});
