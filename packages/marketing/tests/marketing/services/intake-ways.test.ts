// The list's "every way it can go differently" (5dq): one test a case,
// on the code, no model. What the agent says in these cases is in its
// rules (runner/tests/intake-ways-rules.test.ts).
import {
  MarketingIntakeChatState, type MarketingIntakeService,
  MARKETING_INTAKE_SERVICES,
} from "@payroll/contract";
import { describe, expect, it } from "vitest";
import {
  marketingChatApply, type MarketingIntakeAgentTurn,
} from "../../../src/marketing/services/intake-chat-apply";
import { marketingIntakeSet }
  from "../../../src/marketing/services/intake-chat-sets";
import { marketingScrubbed, MARKETING_SECRET_MARK }
  from "../../../src/marketing/services/intake-scrub";
import {
  marketingIntakeLine, marketingIntakeOpen, marketingLineRefusal,
  marketingLineSkipped,
} from "../../../src/marketing/services/intake-lines";

const AT = "2026-12-25T10:00:00.000Z";
const chat = (service: MarketingIntakeService = "website",
  more: object = {}) => MarketingIntakeChatState.parse({
  client: "demo-bakery", order: "o-1", service, status: "open",
  scenario: null, turns: [{ from: "client", text: "hello", at: AT }],
  floor: {}, brief: {}, briefVersion: 0, uploads: [], study: null,
  ready: false, sector: "food-drink", sectorWords: "A bakery.",
  startedAt: AT,
  ...more });
const say = (st: ReturnType<typeof chat>,
  floor: NonNullable<MarketingIntakeAgentTurn["floor"]>) =>
  marketingChatApply(st, { say: "Noted.", floor }, AT);
const after = (st: ReturnType<typeof chat>,
  floor: NonNullable<MarketingIntakeAgentTurn["floor"]>) => {
  const r = say(st, floor);
  if (!r.ok) throw new Error(r.problems.join("; "));
  return r;
};
const line = (field: string, s: MarketingIntakeService = "website") =>
  marketingIntakeLine(s, field)!;
const fields = (s: MarketingIntakeService) => marketingIntakeSet(s)
  .stages.flatMap((t) => t.questions).filter((q) => q.field);
const read = (field: string, value: string) => ({
  floor: { [field]: { value, at: AT } },
  prefilled: { [field]: "site-study" as const } });

describe("every way it can go differently", () => {
  it("new company with nothing online: 'none' closes the site line",
    () => {
      const r = after(chat(), [{ field: "site", value: "none" }]);
      expect(r.state.scenario).toBe("new");
      expect(r.site).toBeNull();
      expect(marketingIntakeOpen(r.state)).not.toContain("site");
    });
  it("no website: every other line is still to be asked", () => {
    const r = after(chat(), [{ field: "site", value: "none" }]);
    expect(marketingIntakeOpen(r.state)).toEqual(expect.arrayContaining(
      ["offer", "pages", "domain", "approver"]));
  });
  it("site down, half built or closed: nothing read, nothing closed",
    () => {
      const open = marketingIntakeOpen(chat());
      expect(open).toEqual(expect.arrayContaining(
        fields("website").filter((q) => q.required).map((q) => q.field)));
    });
  it("social pages not linked, private or not theirs: no bare yes",
    () => {
      expect(marketingLineRefusal(line("channels", "organic-social"),
        "yes")).toContain("a yes or no alone is not it");
    });
  it("several pages of one brand: what was read waits for their word",
    () => {
      const st = chat("organic-social", read("channels",
        "Instagram a, Instagram b"));
      expect(marketingIntakeOpen(st)).toContain("channels");
    });
  it("a line that needs their yes is open with no message of theirs",
    () => {
      const at = { value: "Demo Bakery", at: AT };
      const q = line("tradeName");
      const open = (e: object) => marketingIntakeOpen(chat("website",
        { floor: { [q.field!]: e } }));
      expect(open(at)).toContain(q.field);
      expect(open({ ...at, said: "0" })).not.toContain(q.field);
      const r = after(chat(), [{ field: q.field!, value: "Demo Bakery" }]);
      expect(r.state.floor[q.field!]?.said).toBe("0");
    });
  it("two places say different things: their correction stands", () => {
    const st = chat("website", read("publicPhone", "04 111 1111"));
    const r = after(st, [{ field: "publicPhone", value: "04 222 2222" }]);
    expect(r.state.floor["publicPhone"]?.value).toBe("04 222 2222");
    expect(marketingIntakeOpen(r.state)).not.toContain("publicPhone");
  });
  it("a rival's address as an example is never their site", () => {
    const r = after(chat(), [{ field: "rivals",
      value: "rival-bakery.example does good cakes" }]);
    expect(r.site).toBeNull();
    expect(r.state.floor["site"]).toBeUndefined();
  });
  it("not the owner, or an agency: who approves is a named fact", () => {
    for (const s of MARKETING_INTAKE_SERVICES) {
      expect(line("approver", s).answer).toBe("fact");
    }
  });
  it("several brands or branches: asked in every service", () => {
    for (const s of MARKETING_INTAKE_SERVICES) {
      expect(line("branches", s).required).toBe(true);
    }
  });
  it("two orders together: a common line is the same line in both",
    () => {
      const [a, b] = [fields("website"), fields("organic-social")];
      const other = new Map(b.map((q) => [q.field, q.answer]));
      const shared = a.filter((q) => other.has(q.field));
      expect(shared.length).toBeGreaterThan(20);
      expect(shared.filter((q) => other.get(q.field) !== q.answer))
        .toEqual([]);
    });
  it("a returning client: what we know is confirmed, not asked anew",
    () => {
      const st = chat("website", { floor: { tradeName: {
        value: "Demo Bakery", at: AT } },
      prefilled: { tradeName: "profile" } });
      expect(marketingIntakeOpen(st)).toContain("tradeName");
      const r = after(st, [{ field: "tradeName", value: "Demo Bakery" }]);
      expect(marketingIntakeOpen(r.state)).not.toContain("tradeName");
    });
  it("a client who does not know: the line stays open", () => {
    const r = say(chat(), [{ field: "offer", value: "I don't know yet" }]);
    expect(r.ok).toBe(false);
  });
  it("'you decide' is never an answer, taste or fact", () => {
    for (const q of fields("website")
      .filter((x) => !x.free && !x.named)) {
      expect(marketingLineRefusal(q, "you can decide")).toBeDefined();
    }
  });
  it("non-answers close nothing", () => {
    for (const v of ["yes we do", "Yes, sure", "I will send them next week",
      "later please", "not yet, I have questions", "I refuse", "maybe",
      "-", "?", "whatever you think"]) {
      expect(marketingLineRefusal(line("domain"), v), v).toBeDefined();
    }
    expect(marketingLineRefusal(line("domain"), "none, we buy x.ae"))
      .toBeUndefined();
  });
  it("a line is left out only by its rule on the client's own answer",
    () => {
      const q = line("oldAddresses");
      const floor = (e: object) => ({ service: "website" as const,
        sector: "software", floor: { site: e as never } });
      const none = { value: "none", at: AT };
      expect(marketingLineSkipped(floor(none), q)).toBe(false);
      expect(marketingLineSkipped(floor({ ...none, said: "0" }), q))
        .toBe(true);
      expect(marketingLineSkipped(floor({ value: "a.ae", at: AT,
        said: "0" }), q)).toBe(false);
      expect(marketingLineSkipped(floor(none), line("permits"))).toBe(true);
      expect(marketingLineSkipped({ ...floor(none), sector: "health" },
        line("permits"))).toBe(false);
    });
  it("the motion closes only on one of the three", () => {
    const q = line("motion");
    for (const v of ["whatever looks good", "film or live 3D"]) {
      expect(marketingLineRefusal(q, v), v).toBeDefined();
    }
    expect(marketingLineRefusal(q, "Live 3D, please")).toBeUndefined();
  });
  it("a password is not kept, and the client is told", () => {
    const x = marketingScrubbed("our password is Hunter2-secret!");
    expect(x.words).toContain(MARKETING_SECRET_MARK);
    expect(x.words).not.toContain("Hunter2");
  });
  it("a sector we may not advertise freely: the permit is asked", () => {
    expect(marketingIntakeOpen(chat("website", { sector: "health" })))
      .toContain("permits");
  });
  it("a file that cannot be opened closes nothing", () => {
    const st = chat("website", { uploads: [{ name: "a.ai", ref: "f-1",
      read: false, summary: "could not be opened", at: AT }] });
    expect(marketingIntakeOpen(st)).toContain("assets");
  });
  it("a picture not theirs: a refusal keeps the line open", () => {
    const q = fields("website").find((x) => x.answer === "consent")!;
    expect(marketingLineRefusal(q, "no")).toContain("stays open");
  });
  it("a date we cannot meet: the date is a line, never guessed", () => {
    expect(marketingLineRefusal(line("launch"), "yes")).toBeDefined();
    expect(marketingLineRefusal(line("launch"), "you decide"))
      .toBeDefined();
  });
  it("a changed closed line opens what it touches", () => {
    const q = fields("website").find((x) => x.touches?.length
      && x.field !== "site")!;
    const [first, touched] = [q.field!, q.touches![0]!];
    const floor = { [first]: { value: "one", at: AT },
      [touched]: { value: "two", at: AT }, site: { value: "none", at: AT } };
    const r = after(chat("website", { floor }),
      [{ field: first, value: "three" }]);
    expect(r.state.floor[touched]).toBeUndefined();
    expect(marketingIntakeOpen(r.state)).toContain(touched);
  });
  it("and what hangs on those lines in turn", () => {
    const floor = Object.fromEntries(["rebrand", "tradeName", "names"]
      .map((f) => [f, { value: "one", at: AT }]));
    const r = after(chat("website",
      { floor: { ...floor, site: { value: "none", at: AT } } }),
    [{ field: "rebrand", value: "a new name" }]);
    expect(r.state.floor["tradeName"]).toBeUndefined();
    expect(r.state.floor["names"]).toBeUndefined();
    expect(r.state.ready).toBe(false);
  });
  it("a client who goes quiet: kept, on hold, open where it stopped",
    () => {
      const r = after(chat(), [{ field: "contact",
        value: "Sara, 0501234567" }]);
      const back = MarketingIntakeChatState.parse(
        JSON.parse(JSON.stringify(r.state)));
      expect(back.floor).toEqual(r.state.floor);
      expect(marketingIntakeOpen(back).length).toBeGreaterThan(0);
    });
});
