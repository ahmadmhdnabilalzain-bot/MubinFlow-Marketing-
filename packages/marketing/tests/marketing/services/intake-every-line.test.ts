// The client's examples are asked and never a must; every other line
// is a must, closed by the message that holds it (LEDGER 5dv).
import { describe, expect, it } from "vitest";
import { MARKETING_INTAKE_SERVICES } from "@payroll/contract";
import { marketingIntakeSet }
  from "../../../src/marketing/services/intake-chat-sets";
import { marketingFloorOf }
  from "../../../src/marketing/services/intake-chat-floor";
import { marketingScopeBenchmarks }
  from "../../../src/marketing/services/intake-chat-scope";
import { marketingIntakeLine, marketingLineRefusal }
  from "../../../src/marketing/services/intake-lines";

const questions = (s: (typeof MARKETING_INTAKE_SERVICES)[number]) =>
  marketingIntakeSet(s).stages.flatMap((x) => x.questions);
const client = (text: string) => ({ from: "client" as const, text });
const state = (...texts: string[]) => ({ service: "website" as const,
  turns: texts.map(client), floor: {}, benchmarks: [], uploads: [],
  sector: "software" }) as never;
const LONG = "We are Mimi Cakes in Al Quoz, custom cakes for families, "
  + "open nine to six, Mariam approves within a day";

describe("the examples the client likes", () => {
  it.each(MARKETING_INTAKE_SERVICES)("%s: asked, and any answer closes "
    + "it, with no direction to pick", (service) => {
    const q = marketingIntakeLine(service, "references")!;
    expect(q).toBeDefined();
    for (const v of ["none", "you decide", "whatever you think", "Cartier"]) {
      expect(marketingLineRefusal(q, v), v).toBeUndefined();
    }
    expect(marketingIntakeSet(service).guardrails)
      .not.toHaveProperty("directions");
  });
  it("takes a name, any number of them, and the whole of what they like",
    () => {
      const names = Array.from({ length: 8 }, (_, i) => `Jeweller${i}`);
      const like = "the slow movement of the page ".repeat(30).trim();
      const r = marketingScopeBenchmarks(state(names.join(", ")),
        { say: "", benchmarks: names.map((named) => ({ named, like })) },
        true);
      expect(r.problems).toEqual([]);
      expect(r.value).toHaveLength(8);
      expect(r.value[0]).toEqual({ named: "Jeweller0", like });
      const made = marketingScopeBenchmarks(state("none of those"),
        { say: "", benchmarks: [{ named: "Cartier", like: "calm" }] }, true);
      expect(made.problems).toHaveLength(1);
    });
});

it("takes an address it showed only once the client says yes", () => {
  const url = "https://example.org/shop";
  const shown = (reply: string, confirmed: boolean) =>
    marketingScopeBenchmarks({ service: "website", benchmarks: [], turns: [
      client("I like Atelier"), { from: "agent", text: `Is it ${url} ?` },
      client(reply)] } as never, { say: "", benchmarks: [{ url,
      named: "Atelier", like: "calm",
      confirm: { confirmed, words: reply } }] }, true);
  expect(shown("Yes", true).problems).toEqual([]);
  expect(shown("no, another one", false).problems).toHaveLength(1);
});

describe("every line is a must", () => {
  it.each(MARKETING_INTAKE_SERVICES)("%s: every question is held by the "
    + "door", (service) => {
    expect(questions(service).length).toBeGreaterThan(0);
    for (const q of questions(service)) {
      expect(["assets", "deliverables", q.field], q.id)
        .toContain(q.field ?? q.records);
    }
  });
  it("one long first message closes many lines, each under its own id",
    () => {
      const st = state(LONG, "and the price list is on its way");
      const floor = ["offer", "buyer", "approver", "hours", "publicAddress"]
        .map((field) => ({ field, value: LONG, from: [0] }));
      const r = marketingFloorOf(st, { say: "", floor }, "2026-12-25");
      expect(r.problems).toEqual([]);
      for (const f of floor) expect(r.floor[f.field]?.said).toBe("0");
    });
  it("files one word sent in several parts under all of them", () => {
    const r = marketingFloorOf(state(LONG, "[a file]"), { say: "",
      floor: [{ field: "offer", value: LONG }] }, "2026-12-25");
    expect(r.floor["offer"]?.said).toBe("0,1");
  });
  it("an answer is filed only under a message the client sent", () => {
    const r = marketingFloorOf(state(LONG), { say: "",
      floor: [{ field: "offer", value: LONG, from: [7] }] }, "2026-12-25");
    expect(r.problems.join()).toMatch(/not a message of the client/);
    expect(r.floor["offer"]).toBeUndefined();
  });
  it("a story is counted in the client's words, never the agent's", () => {
    const steps = "one two three four five six seven eight nine ten "
      .repeat(3);
    const r = marketingFloorOf(state("hi"), { say: "",
      floor: [{ field: "steps", value: steps }] }, "2026-12-25");
    expect(r.problems.join()).toMatch(/whole story/);
    const told = marketingFloorOf(state(steps), { say: "",
      floor: [{ field: "steps", value: "They bake to order" }] },
    "2026-12-25");
    expect(told.problems).toEqual([]);
  });
  it("half an answer stays open however often it comes", () => {
    let floor = {};
    for (const v of ["everyone", "anyone really", "all people"]) {
      const r = marketingFloorOf({ ...state(v) as object, floor } as never,
        { say: "", floor: [{ field: "buyer", value: v }] }, "2026-12-25");
      expect(r.problems.join(), v).toMatch(/too general/);
      floor = r.floor;
    }
    expect(floor).toEqual({});
  });
});
