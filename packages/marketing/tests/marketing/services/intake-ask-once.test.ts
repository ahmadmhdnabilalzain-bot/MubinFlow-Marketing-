// A word guard may ask again, it may never lock (LEDGER 5dq): a name
// that looks like a put-off is kept, and whatever the guard sends back
// is kept when the client says it again or confirms it.
import { describe, expect, it } from "vitest";
import {
  MARKETING_INTAKE_SERVICES, type MarketingIntakeChatState,
} from "@payroll/contract";
import { marketingFloorOf }
  from "../../../src/marketing/services/intake-chat-floor";
import { marketingIntakeLine }
  from "../../../src/marketing/services/intake-lines";

const NAMES = ["Maybe Tomorrow Trading FZ-LLC", "Maybe Cafe",
  "Later Gator Events LLC", "Later Restaurant",
  "Skip Hire & Waste Removal LLC", "Hold On Pet Boarding LLC",
  "Not Yet Rated Cafe", "Ask Me Travel LLC", "بعدين للأثاث",
  "بعد شوي كافيه", "Perhaps Perfumes", "Maybe Baby Nursery",
  "Pass Fitness Club", "Wait And See Tailors", "Later Alligator Toys",
  "Remind Me Gifts", "لاحقا للتجارة", "مدري كافيه"];
const OTHERS = ["later closing at midnight in Ramadan",
  "later payment with Tabby or cash", "maybe 500 AED a box"];

type Service = typeof MARKETING_INTAKE_SERVICES[number];
type State = MarketingIntakeChatState;
const chat = (service: Service) => ({ service, floor: {}, turns: [] }) as
  unknown as State;
/** We ask back, quoting the words held for this line. */
const asked = (st: State, field: string): State => ({ ...st,
  askedBack: { field, turn: st.turns.length },
  turns: [...st.turns, { from: "agent" as const, at: "2026-12-31",
    text: `You said "${st.sentBack?.[field]?.value}": is that it?` }] });
/** The client says `text` and the agent records `value`. */
function says(st: State, field: string, text: string, value = text) {
  const turns = [...st.turns, { from: "client" as const, text,
    at: "2026-12-31" }];
  const r = marketingFloorOf({ ...st, turns },
    { say: "", floor: [{ field, value }] }, "2026-12-31");
  return { ...st, turns, floor: r.floor, sentBack: r.sentBack,
    problems: r.problems } as State & { problems: string[] };
}
const has = (s: Service, f: string) =>
  marketingIntakeLine(s, f) !== undefined;

describe.each(MARKETING_INTAKE_SERVICES)("%s", (service) => {
  const named = ["legalName", "billTo", "names", "brands", "approver"]
    .filter((f) => has(service, f));
  it("takes a name at once on a line that holds a name", () => {
    expect(named).toContain("legalName");
    for (const f of named) {
      for (const n of NAMES) {
        expect(says(chat(service), f, n).floor[f]?.value,
          `${f}: ${n}`).toBe(n);
      }
    }
  });
  it("still holds a name line for a bare put-off", () => {
    for (const v of ["later", "maybe later", "بعدين", "not yet"]) {
      expect(says(chat(service), "legalName", v).floor["legalName"], v)
        .toBeUndefined();
    }
  });
  it("asks once at most on any other line, then keeps it", () => {
    for (const v of [...NAMES, ...OTHERS]) {
      const first = says(chat(service), "offer", v);
      const done = first.floor["offer"] ? first : says(
        asked(first, "offer"), "offer", "yes, that is right", v);
      expect(done.floor["offer"]?.value, v).toBe(v);
    }
  });
  it("keeps what they say again, or confirm with a yes", () => {
    const first = says(chat(service), "offer", "fine");
    expect(first.floor["offer"]).toBeUndefined();
    expect(first.problems.join()).toMatch(/ask if that is their answer/);
    expect(says(first, "offer", "fine").floor["offer"]?.value)
      .toBe("fine");
    expect(says(asked(first, "offer"), "offer", "نعم صح", "yes")
      .floor["offer"]?.value).toBe("fine");
  });
  it("does not keep it without a word from the client", () => {
    const first = says(chat(service), "offer", "later");
    const same = marketingFloorOf(first,
      { say: "", floor: [{ field: "offer", value: "later" }] }, "x");
    expect(same.floor["offer"]).toBeUndefined();
    // any other reply is the closing read's: the door waits for it
    expect(says(first, "offer", "what do you mean?", "later")
      .floor["offer"]?.toRead?.reply).toBe("what do you mean?");
  });
  it("never keeps a bare yes as the fact", () => {
    const first = says(chat(service), "offer", "yes");
    expect(says(first, "offer", "yes").floor["offer"]).toBeUndefined();
  });
  it.each([["rivals", "I don't know any"],
    ["rivals", "I don't know of anyone"], ["rivals", "ما أعرف أحد"],
    ["rivals", "ما في"], ["rivalLogos", "I don't know any rival logos"],
    ["rivalLogos", "ما أعرف شعارات المنافسين"]])(
    "closes %s as none: %s", (f, v) => {
      if (!has(service, f)) return;
      expect(says(chat(service), f, v).floor[f]?.value).toBe("none");
    });
  it("takes a payment way that starts with Later at once", () => {
    if (!has(service, "payHow")) return;
    const v = "Later payment with Tabby or cash";
    expect(says(chat(service), "payHow", v).floor["payHow"]?.value)
      .toBe(v);
  });
});
