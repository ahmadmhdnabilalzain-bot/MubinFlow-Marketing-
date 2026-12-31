// No guard in code can lock a line (LEDGER 5dq): each may send an
// answer back once, and the same answer given again is kept for the
// closing read to judge. A name is taken at once.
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
  "one-of": [["motion", "something that moves"]],
  "too-short": [["storyStart", "I just started baking"]],
  "names": [["pieces", "the usual things"]],
  "vague": [["whyUs", "quality and service"]],
};

/** The first service whose set holds the line. */
const serviceOf = (field: string) => MARKETING_INTAKE_SERVICES.find(
  (s) => marketingIntakeLine(s, field) !== undefined)!;

describe("every guard", () => {
  it("has a case here: a new one is added with its own", () => {
    expect(MARKETING_GUARDS.map((g) => g.name).sort())
      .toEqual(Object.keys(CASES).sort());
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
      for (const f of named) {
        expect(says(chat(service), f, v).floor[f]?.value, f)
          .not.toBe(v);
      }
    });
});
