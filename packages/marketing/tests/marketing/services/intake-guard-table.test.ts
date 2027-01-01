// Every guard, against every way a client can answer what it sent back,
// with our message naming that line, another line or none (LEDGER 5dq):
// the line ends open, kept or with the closing read; a must goes to our
// team; and the door is shut on whatever is not kept.
import { describe, expect, it } from "vitest";
import { MARKETING_INTAKE_SERVICES } from "@payroll/contract";
import { marketingReadApply, marketingReadLines }
  from "../../../src/marketing/services/intake-chat-read";
import { marketingFloorOf }
  from "../../../src/marketing/services/intake-chat-floor";
import { MARKETING_GUARDS }
  from "../../../src/marketing/services/intake-guards";
import { marketingIntakeLine, marketingIntakeOpen }
  from "../../../src/marketing/services/intake-lines";

type St = Parameters<typeof marketingFloorOf>[0];
const AT = "2026-12-31";
const STORY = "I began baking for my own family, then neighbours asked "
  + "for cakes, so I left my job and rented a small kitchen in Deira.";
/** A line per guard: what it sends back, and a real answer to it. */
const LINES: Record<string, [string, string, string]> = {
  "none": ["offer", "none", "Custom cakes for families in Dubai"],
  "promised": ["pictures", "I'll send them", "none"],
  "put-off": ["offer", "later", "Custom cakes for families in Dubai"],
  "pending": ["licence", "applied, it is being processed", "DED 4432"],
  "says-nothing": ["offer", "fine", "Custom cakes for families"],
  "you-decide": ["offer", "you decide", "Custom cakes for families"],
  "refusal": ["payHow", "We won't take cash, only cards", "Cards only"],
  "one-of": ["motion", "something that moves", "live-3d"],
  "too-short": ["storyStart", "I just started baking",
    `${STORY} ${STORY} ${STORY}`],
  "names": ["pieces", "the usual things", "none"],
  "vague": ["whyUs", "quality and service", "We bake the same day"],
  "licence-held": ["licence", "none", "DED 4432"],
  "logo-file": ["logoFiles", "we haven't got one", "it is on our van"],
};
const serviceOf = (field: string) => MARKETING_INTAKE_SERVICES.find(
  (s) => marketingIntakeLine(s, field) !== undefined)!;

/** How the client answers, and what the seat then records. */
const REPLIES = ["same words", "other words", "yes", "no", "question",
  "put off", "another answer"] as const;
function reply(how: typeof REPLIES[number], held: string, real: string) {
  const said = { "same words": held, "other words": "as I told you before",
    "yes": "yes", "no": "no that's wrong", "question": "what do you mean?",
    "put off": "ask me next week", "another answer": real }[how];
  const recorded = how === "same words" || how === "other words"
    || how === "no" || how === "question" || how === "put off" ? held
    : how === "yes" ? "yes" : real;
  return { said, recorded };
}

function turn(st: St, field: string, said: string, value: string) {
  const turns = [...st.turns, { from: "client" as const, text: said,
    at: AT }];
  const r = marketingFloorOf({ ...st, turns },
    { say: "", floor: [{ field, value }] }, AT);
  return { ...st, turns, floor: r.floor, sentBack: r.sentBack,
    ...(r.musts ? { musts: r.musts } : {}) } as St;
}

/** The answer sent back once, then answered this way. */
function run(field: string, held: string, real: string,
  how: typeof REPLIES[number], named: string | undefined,
  sector: string) {
  const start = { service: serviceOf(field), floor: {}, sector,
    uploads: [], benchmarks: [], turns: [] } as never as St;
  const first = turn(start, field, held, held);
  const turns = [...first.turns, { from: "agent" as const,
    text: "Is that your answer?", at: AT }];
  const asked = { ...first, turns,
    ...(named ? { askedBack: { field: named, turn: first.turns.length } }
      : {}) } as St;
  const x = reply(how, held, real);
  return turn(asked, field, x.said, x.recorded);
}

const CASES = Object.entries(LINES).flatMap(([guard, l]) =>
  REPLIES.flatMap((how) => (["this", "wrong", "none"] as const)
    .map((name) => [guard, how, name, ...l] as const)));

describe("the table of guards and answers", () => {
  it("has a line for each guard but consent, walked on its own", () => {
    expect([...Object.keys(LINES), "consent"].sort())
      .toEqual(MARKETING_GUARDS.map((g) => g.name).sort());
  });
  it.each(CASES)("%s, %s, our message naming %s",
    (guard, how, name, field, held, real) => {
      const st = run(field, held, real, how,
        name === "none" ? undefined : name === "this" ? field : "goal",
        // where a licence is required, its must speaks first
        guard === "pending" ? "retail" : "food-drink");
      const g = MARKETING_GUARDS.find((x) => x.name === guard)!;
      // a list's line waits for the reader, with no row of our team's
      const must = g.kind === "must" && !g.byReader;
      const at = st.floor[field];
      const got = !at ? "open" : at.toRead ? "read" : "kept";
      // the words again close a wording guard; a real answer closes
      // anything but the logo files; a must is met no other way
      // a list's line holds only its names: said again, the closing
      // read maps their words to one or leaves it open
      const listed = guard === "one-of" || guard === "names";
      const want = how === "another answer"
        ? guard === "logo-file" ? "open" : "kept"
        : listed ? how === "yes" && name !== "this" ? "open" : "read"
        : must ? "open" : how === "same words" ? "kept"
        // a yes counts only for the line our message named; any other
        // reply on a held line is the closing read's, whatever we asked
        : how !== "yes" ? "read" : name === "this" ? "kept" : "open";
      expect(got).toBe(want);
      // a number given after "none": the row waits for the reader's yes
      const waits = guard === "licence-held" && how === "another answer";
      if (waits) return;
      expect(Object.keys(st.musts ?? {}))
        .toEqual(must && want === "open" ? [field] : []);
      expect(marketingIntakeOpen(st).includes(field)).toBe(want === "open");
      // the door also waits for every line on the closing read's desk
      if (want === "read") {
        expect(marketingReadLines(st).find((l) => l.field === field)?.reply)
          .toBeDefined();
      }
    });
});

describe("a consent refused", () => {
  const field = "proofRights";
  const no = (st: St) => {
    const turns = [...st.turns, { from: "agent" as const,
      text: "May we show their names?", at: AT },
    { from: "client" as const, text: "no", at: AT }];
    const r = marketingFloorOf({ ...st, turns }, { say: "", floor: [{
      field, value: "no", answer: "no",
      question: "May we show their names?" }] }, AT);
    return { ...st, turns, floor: r.floor, declined: r.declined,
      ...(r.musts ? { musts: r.musts } : {}) } as St;
  };
  it("stays open, and the second time is our team's", () => {
    const start = { service: serviceOf(field), floor: {}, uploads: [],
      benchmarks: [], turns: [] } as never as St;
    const once = no(start);
    expect(once.floor[field]).toBeUndefined();
    expect(once.musts).toBeUndefined();
    const twice = no(once);
    expect(twice.floor[field]).toBeUndefined();
    expect(twice.musts?.[field]?.words).toBe("no");
    expect(marketingIntakeOpen(twice)).toContain(field);
  });
});

// a value outside a line's list is never stored, however often said
describe.each([["language", "Urdu"], ["motion", "both"],
  ["package", "lots"]])("%s said as %s", (field, words) => {
  const twice = () => run(field, words, words, "same words", field,
    "food-drink");
  it("waits for the closing read", () => {
    const st = twice();
    expect(st.floor[field]?.toRead?.reply).toBe(words);
    expect(marketingReadLines(st)[0]!.holds).toContain("Only:");
  });
  it.each([[undefined], ["neither"]])(
    "stays open where the reader maps it to %s", (value) => {
      const r = marketingReadApply(twice(), [{ field, whole: true,
      proven: "yes" as const,
        ...(value ? { value } : {}) }]);
      expect("state" in r && r.state.floor[field]).toBeFalsy();
      expect("state" in r && r.short[0]).toContain(field);
    });
});
describe("a listed name the reader gives", () => {
  it("is what is stored", () => {
    const st = run("motion", "both", "both", "same words", "motion",
      "food-drink");
    const one = marketingIntakeLine(serviceOf("motion"), "motion")!
      .oneOf![0]!;
    const r = marketingReadApply(st, [{ field: "motion", whole: true,
      value: one }]);
    expect("state" in r && r.state.floor["motion"]?.value).toBe(one);
  });
});
describe("opening hours left to us", () => {
  it("are the closing read's when said again", () => {
    const v = "you decide";
    const st = run("hours", v, v, "same words", "hours", "food-drink");
    expect(st.floor["hours"]?.toRead?.reply).toBe(v);
  });
});
