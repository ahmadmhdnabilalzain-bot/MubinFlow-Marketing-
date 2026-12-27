// The chat of a combined identity-and-website order (LEDGER 4rl, 4rq,
// 4ro): one concept for both services, said back and confirmed once;
// each service keeps its own rounds; no price is said; either half can
// stand alone. The agent's words are scripted here (LEDGER 4sm).
import { marketingMemoryStore } from "../../src/marketing";
import { describe, expect, it } from "vitest";
import {
  marketingComboChat, type ComboAgentTurn, type ComboChatState,
  type ComboRecord, type ComboRecords, type ComboShown,
} from "../../src/marketing/services/combo-chat";

const C = "demo-bakery", ID = "combo-1";
const me = { kind: "client", id: "noor" } as const;
const SHOWN: ComboShown[] = [
  { id: "c1-1", headline: "Warm morning", idea: "bread at sunrise" },
  { id: "c1-2", headline: "Quiet craft", idea: "hands and flour" }];
const LIMITS = { logo: 2, website: 2 };

function memory(): ComboRecords & { all: Map<string, string> } {
  const all = new Map<string, string>();
  return { all,
    get: async <T>(c: string, k: string) => {
      const v = all.get(`${c}|${k}`);
      return v === undefined ? undefined : JSON.parse(v) as T;
    },
    put: async (c, k, v) => { all.set(`${c}|${k}`, JSON.stringify(v)); } };
}

async function rig(orders: ComboRecord["orders"] = { logo: "o-l",
  website: "o-w" }, script: ComboAgentTurn[] = []) {
  const records = memory();
  const combo: ComboRecord = { id: ID, client: C, orders, changes: [],
    openedAt: "2026-12-20T09:00:00.000Z" };
  await records.put("combo-order", `${C}/${ID}`, combo);
  let t = 0, n = 0;
  const seen: string[] = [];
  const chat = marketingComboChat({ records, tries: 2,
    ports: { store: marketingMemoryStore(),
      clock: { now: async () => ({ ok: true as const,
      instant: new Date(Date.UTC(2026, 11, 20, 9, 0, t++)).toISOString() }) }
    } as never,
    agent: async (i) => { seen.push(i.notice ?? "");
      const x = script[Math.min(n++, script.length - 1)];
      if (!x) throw new Error("no turn scripted");
      return x; } });
  const say = (words: string) => chat.reply(C, ID, words, me,
    { concepts: SHOWN, limits: LIMITS });
  const read = async () => (await records.get<ComboRecord>("combo-order",
    `${C}/${ID}`))!;
  return { chat, say, read, records, seen,
    push: (...x: ComboAgentTurn[]) => { script.length = 0;
      script.push(...x); n = 0; } };
}

const ASK = "Warm morning is the one for your logo and your website. "
  + "Shall I go ahead?";
const pick = (c = "c1-1"): ComboAgentTurn => ({ say: ASK, concept: c });
const yes: ComboAgentTurn = { say: "Done: both follow it." , confirmed: true };

describe("one concept for both services", () => {
  it("files the concept only on the client's yes, once", async () => {
    const r = await rig();
    r.push(pick());
    expect((await r.say("the first one")).ok).toBe(true);
    expect((await r.read()).concept).toBeUndefined();
    r.push(yes);
    const a = await r.say("yes");
    expect(a).toMatchObject({ ok: true, say: "Done: both follow it." });
    const c = (await r.read()).concept!;
    expect(c).toMatchObject({ id: "c1-1", headline: "Warm morning",
      idea: "bread at sunrise", said: "yes" });
    // a second yes has nothing said back: nothing is filed again
    r.push(yes);
    expect((await r.say("yes")).ok).toBe(false);
    expect((await r.read()).concept).toEqual(c);
  });
  it("refuses a concept that was not shown, or not said back", async () => {
    const r = await rig();
    r.push(pick("c9-9"));
    expect((await r.say("another")).ok).toBe(false);
    expect(r.seen.at(-1)).toContain("one of the ids shown");
    r.push({ say: "Shall I go ahead?", concept: "c1-1" });
    expect((await r.say("the first")).ok).toBe(false);
    expect(r.seen.at(-1)).toContain("with its headline");
  });
  it("refuses a second concept: a change goes to one service", async () => {
    const r = await rig();
    r.push(pick()); await r.say("one");
    r.push(yes); await r.say("yes");
    r.push({ say: "Quiet craft for both. Shall I go ahead?",
      concept: "c1-2" });
    const a = await r.say("actually the second");
    expect(a).toMatchObject({ ok: false });
    expect(r.seen.at(-1)).toContain("already fixed");
    expect((await r.read()).concept!.id).toBe("c1-1");
  });
});

describe("each service keeps its own rounds", () => {
  const change = (half: "logo" | "website", text: string,
    matter: "taste" | "fact" = "taste"): ComboAgentTurn => ({
    say: `For your ${half}: ${text}. Shall I go ahead?`,
    change: { half, matter, text } });
  async function fixed() {
    const r = await rig();
    r.push(pick()); await r.say("one");
    r.push(yes); await r.say("yes");
    return r;
  }
  async function ask(r: Awaited<ReturnType<typeof rig>>,
    t: ComboAgentTurn) {
    r.push(t); const a = await r.say("please");
    r.push({ say: "Noted.", confirmed: true });
    return [a, await r.say("yes")] as const;
  }
  it("a round of the logo never spends the website's", async () => {
    const r = await fixed();
    await ask(r, change("logo", "warmer colour"));
    await ask(r, change("logo", "thinner line"));
    const c = await r.read();
    expect(c.changes.map((x) => x.half)).toEqual(["logo", "logo"]);
    r.push(change("logo", "a third change"));
    expect((await r.say("more")).ok).toBe(false);
    expect(r.seen.at(-1)).toContain("logo rounds are used");
    const [ok] = await ask(r, change("website", "bigger photos"));
    expect(ok.ok).toBe(true);
    expect((await r.read()).changes).toHaveLength(3);
  });
  it("a fact of the client's own uses no round", async () => {
    const r = await fixed();
    await ask(r, change("logo", "warmer colour"));
    await ask(r, change("logo", "thinner line"));
    await ask(r, change("logo", "our name is spelled Noor's", "fact"));
    const left = (await r.read()).changes.filter((x) =>
      x.half === "logo" && x.matter === "fact");
    expect(left).toHaveLength(1);
  });
  it("4rl: facts of the client's own never spend a round, in any order",
    async () => {
      const r = await fixed();
      await ask(r, change("logo", "our phone is 04 123 4567", "fact"));
      await ask(r, change("logo", "our name is spelled Noor's", "fact"));
      const [a, b] = await ask(r, change("logo", "warmer colour"));
      expect(a.ok && b.ok).toBe(true);
      const [c, d] = await ask(r, change("logo", "thinner line"));
      expect(c.ok && d.ok).toBe(true);
      // Two taste rounds are now used; a fact is still taken at once.
      const [e, f] = await ask(r, change("logo", "new hours 9 to 6",
        "fact"));
      expect(e.ok && f.ok).toBe(true);
      r.push(change("logo", "a third taste change"));
      expect((await r.say("more")).ok).toBe(false);
      expect(r.seen.at(-1)).toContain("logo rounds are used");
    });
  it("a change waits for the one concept when both are held", async () => {
    const r = await rig();
    r.push(change("logo", "warmer colour"));
    expect((await r.say("change")).ok).toBe(false);
    expect(r.seen.at(-1)).toContain("fix the one concept first");
  });
});

describe("either half can stand alone", () => {
  it("a logo-only order has no concept step and no website change",
    async () => {
      const r = await rig({ logo: "o-l" });
      r.push({ say: "For your logo: warmer colour. Shall I go ahead?",
        change: { half: "logo", matter: "taste", text: "warmer colour" } });
      expect((await r.say("warmer")).ok).toBe(true);
      r.push({ say: "For your website: more photos. Shall I go ahead?",
        change: { half: "website", matter: "taste", text: "more photos" } });
      expect((await r.say("photos")).ok).toBe(false);
      expect(r.seen.at(-1)).toContain("no website service");
    });
});

describe("no price (LEDGER 4ro)", () => {
  it("never says a price, in English or Arabic", async () => {
    const r = await rig();
    for (const say of ["Warm morning is yours for AED 1500. Shall I?",
      "Warm morning: the price is fair. Shall I go ahead?",
      "Warm morning بسعر خاص. هل أتابع؟",
      "Warm morning لكم بمبلغ 1500 درهم. هل أتابع؟"]) {
      r.push({ say, concept: "c1-1" });
      expect((await r.say("which")).ok, say).toBe(false);
      expect(r.seen.at(-1)).toContain("no money");
    }
    const kept = JSON.stringify([...r.records.all.values()]);
    expect(kept).not.toMatch(/AED|price|درهم|سعر/i);
  });
});

describe("the agent fails", () => {
  it("holds the turn and says why; nothing is filed", async () => {
    const r = await rig();
    r.push({ say: "" });
    expect((await r.say("hello")).ok).toBe(false);
    const st = await r.records.get<ComboChatState>("combo-chat",
      `${C}/${ID}`);
    expect(st?.notice).toContain("say is empty");
    expect((await r.read()).concept).toBeUndefined();
  });
});
