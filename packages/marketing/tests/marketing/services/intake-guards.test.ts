// No guard in code can lock a line (LEDGER 5dq): each may send an
// answer back once, and the same answer given again is kept for the
// closing read to judge. A name is taken at once.
import { marketingSaidBare }
  from "../../../src/marketing/services/intake-words";
import {
  MARKETING_INTAKE_SERVICES, type MarketingIntakeChatState,
} from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { marketingFloorOf }
  from "../../../src/marketing/services/intake-chat-floor";
import { MARKETING_GUARDS }
  from "../../../src/marketing/services/intake-guards";
import { marketingIntakeLine }
  from "../../../src/marketing/services/intake-lines";

type Service = typeof MARKETING_INTAKE_SERVICES[number];
type State = MarketingIntakeChatState & { problems?: string[] };
const chat = (service: Service) => ({ service, floor: {}, turns: [] }) as
  unknown as State;
function says(st: State, field: string, text: string) {
  const turns = [...st.turns, { from: "client" as const, text,
    at: "2026-12-31" }];
  const r = marketingFloorOf({ ...st, turns },
    { say: "", floor: [{ field, value: text }] }, "2026-12-31");
  return { ...st, turns, floor: r.floor, sentBack: r.sentBack,
    problems: r.problems } as State;
}

/** For each guard, an answer it sends back. */
/** Guards on the thing itself: each refuses, again and again. */
const MUSTS: Record<string, [string, string][]> = {
  "licence-held": [["licence", "none"], ["licence", "we have none"]],
  "logo-file": [["logoFiles", "we haven't got one"],
    ["logoFiles", "mafi logo"]],
  "consent": [["proofRights", "no"], ["proofRights", "I refuse"]],
};

/** Guards on a line's own names: nothing else is ever stored. */
const LISTED: Record<string, [string, string][]> = {
  "one-of": [["motion", "something that moves"]],
  "names": [["pieces", "the usual things"]],
};

const CASES: Record<string, [string, string][]> = {
  "none": [["offer", "no"], ["offer", "none"]],
  "promised": [["pictures", "I'll send them"]],
  "put-off": [["offer", "later"], ["offer", "بعدين"]],
  "pending": [["licence", "applied, it is being processed"]],
  "says-nothing": [["offer", "fine"]],
  "you-decide": [["offer", "you decide"]],
  "refusal": [["never", "We will not show our staff's faces"],
    ["payHow", "We won't take cash, only cards"],
    ["guarantee", "We refuse refunds but we remake the cake"]],
  "too-short": [["storyStart", "I just started baking"]],
  "vague": [["whyUs", "quality and service"]],
};

/** The first service whose set holds the line. */
const serviceOf = (field: string) => MARKETING_INTAKE_SERVICES.find(
  (s) => marketingIntakeLine(s, field) !== undefined)!;

describe("every guard", () => {
  it("has a case here: a new one is added with its own", () => {
    const of = (kind: string, byReader = false) => MARKETING_GUARDS
      .filter((g) => g.kind === kind && !!g.byReader === byReader)
      .map((g) => g.name).sort();
    expect(of("wording")).toEqual(Object.keys(CASES).sort());
    expect(of("must")).toEqual(Object.keys(MUSTS).sort());
    expect(of("must", true)).toEqual(Object.keys(LISTED).sort());
  });
  it.each(Object.entries(LISTED).flatMap(([name, list]) =>
    list.map(([field, value]) => [name, field, value] as const)))(
    "%s never settles %s on its own: %s", (_n, field, value) => {
      const first = says(chat(serviceOf(field)), field, value);
      expect(first.floor[field]).toBeUndefined();
      expect(says(first, field, value).floor[field]?.toRead).toBeDefined();
    });
  it.each(Object.entries(MUSTS).flatMap(([name, list]) =>
    list.map(([field, value]) => [name, field, value] as const)))(
    "%s is met by no saying of %s: %s", (name, field, value) => {
      const q = MARKETING_INTAKE_SERVICES.map((s) =>
        marketingIntakeLine(s, field)).find((x) => x !== undefined)!;
      const guard = MARKETING_GUARDS.find((g) => g.name === name)!;
      expect(guard.refuses(q, marketingSaidBare(value), value,
        { sector: "food-drink", files: false })).toBeDefined();
    });
  it.each(Object.entries(CASES).flatMap(([name, list]) =>
    list.map(([field, value]) => [name, field, value] as const)))(
    "%s sends %s back once, then keeps %s", (_n, field, value) => {
      const first = says(chat(serviceOf(field)), field, value);
      expect(first.floor[field]).toBeUndefined();
      expect(says(first, field, value).floor[field]?.value).toBe(value);
    });
});

describe.each(MARKETING_INTAKE_SERVICES)("%s name lines", (service) => {
  const named = ["legalName", "billTo", "tradeName", "names", "brands"]
    .filter((f) => marketingIntakeLine(service, f)?.named);
  it.each(["Tamam", "تمام", "زين", "Quality Products",
    "Excellent Service", "Nice"])("takes %s at once", (name) => {
    expect(named.length).toBeGreaterThan(0);
    for (const f of named) {
      expect(says(chat(service), f, name).floor[f]?.value, f).toBe(name);
    }
  });
  it.each(["later", "I don't know", "ما أعرف", "yes"])(
    "sends %s back", (v) => {
      expect(named.length).toBeGreaterThan(0);
      for (const f of named) {
        expect(says(chat(service), f, v).floor[f]?.value, f)
          .not.toBe(v);
      }
    });
});

// who signs and who is named are facts; a shop may be called "Yes"
describe("names that are words", () => {
  const st = () => chat("website");
  it.each(["legalName", "approver"].flatMap((f) =>
    ["you decide", "we will not say"].map((v) => [f, v])))(
    "leaves %s said twice as %s to the closing read", (field, v) => {
      const first = says(st(), field!, v!);
      expect(first.floor[field!]).toBeUndefined();
      const again = says(first, field!, v!);
      expect(again.floor[field!]?.toRead?.reply).toBe(v);
    });
  it.each(["Sure", "Okay", "أكيد", "Yes"])(
    "sends the trade name %s back once, then keeps it", (name) => {
      const first = says(st(), "tradeName", name);
      expect(first.floor["tradeName"]).toBeUndefined();
      expect(says(first, "tradeName", name).floor["tradeName"]?.value)
        .toBe(name);
    });
});
