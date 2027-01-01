// Code never judges meaning (LEDGER 5dq): what is not an exact listed
// form goes to the closing reader with the client's newest words, and
// nothing the client gave is lost or stands without a holder.
import { describe, expect, it } from "vitest";
import { MARKETING_INTAKE_SERVICES, marketingChatKey,
  type MarketingIntakeChatState } from "@payroll/contract";
import { marketingIntakeKnown }
  from "../../../src/marketing/services/intake-chat-sets";
import { marketingIntakeLine }
  from "../../../src/marketing/services/intake-lines";
import { marketingAskAnswer, marketingAsks, marketingReadApply,
  marketingReadLines } from "../../../src/marketing";
import { marketingFloorOf }
  from "../../../src/marketing/services/intake-chat-floor";
import { marketingChatApply }
  from "../../../src/marketing/services/intake-chat-apply";
import { marketingLegalRowId, marketingMustRows }
  from "../../../src/marketing/services/legal-must-rows";
import { chatRig, CLIENT } from "./intake-chat-kit";

const AT = "2026-12-07T09:00:00.000Z";
type St = MarketingIntakeChatState;
const chat = (floor = {}, uploads: unknown[] = []) => ({ client: CLIENT,
  order: "o-1", service: "website", sector: "food-drink", floor, turns: [],
  uploads, benchmarks: [], brief: {}, briefVersion: 1,
  status: "open", scenario: "new", study: null, ready: false,
  startedAt: AT }) as never as St;
const file = (name: string, at = AT) => ({ name, ref: `evidence/${name}`,
  read: true, summary: "A picture.", at });
const held = (value: string) => ({ value, at: AT, said: "0" });

/** Our question, their words, and what the seat records of them. */
function turn(st: St, field: string, words: string, value: string | null =
words, extra: Record<string, string> = {}, ask = `About ${field}?`) {
  const turns = [...st.turns, { from: "agent" as const, text: ask, at: AT },
    { from: "client" as const, text: words, at: AT }];
  const r = marketingFloorOf({ ...st, turns }, { say: "", floor:
    value === null ? [] : [{ field, value, ...extra }] } as never, AT);
  return { ...st, turns, floor: r.floor, sentBack: r.sentBack,
    ...(r.musts ? { musts: r.musts } : {}),
    ...(r.askedLogo ? { askedLogo: r.askedLogo } : {}) } as St;
}

/** The reader says of one line; every other line is whole. */
function read(st: St, field: string, whole: boolean, value?: string) {
  const r = marketingReadApply(st, marketingReadLines(st).map((l) =>
    l.field === field ? { field, whole, value,
      proven: whole ? "yes" as const : "no" as const,
      ...(whole ? {} : { missing: "cannot tell" }) }
      : { field: l.field, whole: true, proven: "yes" as const }));
  if ("error" in r) throw new Error(r.error);
  return r;
}
const line = (st: St, field: string) => marketingReadLines(st)
  .find((l) => l.field === field);

describe("a reply to \"is this your logo?\"", () => {
  const asked = () => turn(chat({}, [file("mark.png")]), "logoFiles",
    "It is on our van", "on our van");
  it.each(["Yes please", "yes it is", "نعم صح", "Yes, that is my logo.",
    "Yes, it's our logo", "هذا شعارنا", "اي هذا اللوقو"])(
    "that is no listed yes goes to the reader: %s", (words) => {
      const st = turn(asked(), "logoFiles", words, "yes", {},
        "Is this your logo?");
      expect(st.musts?.["logoFiles"]).toBeUndefined();
      expect(st.floor["logoFiles"]?.file).toBe("evidence/mark.png");
      expect(line(st, "logoFiles")?.reply).toContain(words);
      expect(read(st, "logoFiles", true).state.floor["logoFiles"]?.file)
        .toBe("evidence/mark.png");
    });
  it("is asked once more after a no, and then goes to our team", () => {
    let st = turn(asked(), "logoFiles", "not that one", "no", {},
      "Is this your logo?");
    st = read(st, "logoFiles", false).state;
    expect(st.floor["logoFiles"]).toBeUndefined();
    expect(st.musts?.["logoFiles"]).toBeUndefined();
    expect(st.askedLogo?.again).toBe(true);
    st = turn(st, "logoFiles", "hmm, maybe", "maybe", {},
      "Should we build with the picture you sent as your mark?");
    st = read(st, "logoFiles", false).state;
    expect(st.musts?.["logoFiles"]?.words).toContain("hmm, maybe");
  });
});

describe("a change that trips a word guard", () => {
  it.each([["Cash and card", "We won't take cash, only cards"],
    ["Cakes", "Cakes for offices, can you believe it?"]])(
    "%s then %s: both go to the reader", (was, now) => {
      let st = turn(chat({ offer: held(was) }), "offer", now);
      st = turn(st, "offer", "yes");
      expect(st.floor["offer"]?.value).toBe(was);
      expect(line(st, "offer")?.saved).toBe(was);
      expect(line(st, "offer")?.reply).toContain(now);
      expect(line(st, "offer")?.reply).toContain("yes");
      expect(read(st, "offer", true, now).state.floor["offer"]?.value)
        .toBe(now);
    });
  it("never deletes the answer when the reader cannot tell", () => {
    const st = turn(chat({ offer: held("Cakes") }), "offer", "why?");
    const r = read(st, "offer", false);
    expect(r.state.floor["offer"]?.value).toBe("Cakes");
    expect(line(r.state, "offer")).toBeDefined();
    expect(r.short.join()).toMatch(/one question.*Cakes.*why\?/s);
  });
  it("tells the seat in that turn, once, and keeps it", () => {
    const base = chat({ offer: held("Cakes") });
    const st = { ...base, turns: [{ from: "agent", text: "Offer?", at: AT },
      { from: "client", text: "why?", at: AT }] } as St;
    const t = { say: "Noted.", floor: [{ field: "offer", value: "why?" }] };
    const a = marketingChatApply(st, t as never, AT);
    expect(a.ok).toBe(false);
    if (a.ok) return;
    expect(a.problems.join()).toContain('"offer" keeps');
    const again = marketingChatApply({ ...st, ...a.kept }, t as never, AT);
    expect(again.ok ? "" : again.problems.join()).not.toContain("keeps");
  });
});

describe("a team answer that settles nothing", () => {
  it.each(["not settled", "I will call them", "ok"])(
    "leaves the row waiting, noted, with no line of ours: %s",
    async (answer) => {
      const s = (await chatRig([], [])).r.ports.store;
      const st = turn(chat(), "licence", "none");
      const made = await s.create(CLIENT, "intake-chat", st as never);
      expect(made).toMatchObject({ ok: true });
      expect(await marketingMustRows(s, st, AT)).toBe(true);
      const [row] = await marketingAsks(s, CLIENT);
      for (let n = 0; n < 2; n += 1) {
        expect(await marketingAskAnswer(s, CLIENT, row!.id, answer))
          .toBe(true);
      }
      const [still] = await marketingAsks(s, CLIENT);
      expect(still?.id).toBe(row!.id);
      expect(still?.words).toContain(answer);
      const kept = await s.get(CLIENT, "intake-chat", CLIENT);
      expect(kept.ok && kept.record.turns.filter((x) =>
        x.from === "agent")).toEqual(st.turns.filter((x) =>
        x.from === "agent"));
      expect(await marketingAskAnswer(s, CLIENT, row!.id,
        "settled: needs none")).toBe(true);
      expect(await marketingAsks(s, CLIENT)).toEqual([]);
    });
});

describe("no row is left without a holder", () => {
  it("keeps every line's row waiting on an answer that settles nothing",
    async () => {
      const s = (await chatRig([], [])).r.ports.store;
      let lines = 0;
      for (const [n, service] of MARKETING_INTAKE_SERVICES.entries()) {
        const st = { ...chat(), service, order: `o-${n}` } as St;
        const musts = Object.fromEntries(marketingIntakeKnown(service)
          .filter((f) => marketingIntakeLine(service, f) !== undefined)
          .map((f) => [f, { words: "x", question: "q", said: "0" }]));
        const old = await s.get(CLIENT, "intake-chat",
          marketingChatKey(CLIENT, service));
        expect(old.ok).toBe(false);
        const made = await s.create(CLIENT, "intake-chat",
          { ...st, musts } as never);
        expect(made).toMatchObject({ ok: true });
        await marketingMustRows(s, { ...st, musts } as St, AT);
        for (const f of Object.keys(musts)) {
          const id = marketingLegalRowId(CLIENT, st.order, f);
          expect(await marketingAskAnswer(s, CLIENT, id, "ok"), f)
            .toBe(true);
          const row = await s.get(CLIENT, "task", id);
          expect(row.ok && row.record.state, f).toBe("waiting-for-person");
          lines += 1;
        }
      }
      expect(lines).toBeGreaterThan(50);
    }, 60_000);
});

describe("a new logo file", () => {
  it.each([{ file: "evidence/new.png" }, {}])(
    "replaces the old under the same words %o", (named) => {
      let st = chat({ logoFiles: { ...held("our logo"),
        file: "evidence/old.png" } }, [file("old.png"), file("new.png")]);
      st = turn(st, "logoFiles", "use this new logo instead", "our logo",
        named);
      expect(st.floor["logoFiles"]?.file).toBe("evidence/new.png");
    });
});

describe("the smaller cases", () => {
  it.each(["mark.tif", "mark.tiff", "mark.psd"])("%s is a picture",
    (name) => {
      const st = turn(chat({}, [file(name)]), "logoFiles", "attached",
        "our logo", { file: `evidence/${name}` });
      expect(st.floor["logoFiles"]?.file).toBe(`evidence/${name}`);
    });
  it("a refused list name said again, refused by the reader, files the "
    + "row", () => {
    let st = turn(chat(), "motion", "radio");
    st = turn(st, "motion", "radio");
    const r = read(st, "motion", false);
    expect(r.state.floor["motion"]).toBeUndefined();
    expect(r.state.musts?.["motion"]?.words).toBe("radio");
  });
  it("reads the client's later words on a line our team settled", () => {
    let st = chat({ licence: held("needs none") });
    st = { ...st, musts: { licence: { words: "none", question: "q",
      said: "0", ruling: { row: "r", by: "account-manager",
        answer: "settled: needs none", value: "needs none",
        said: "0" } } } } as St;
    st = turn(st, "licence", "why?");
    expect(st.musts?.["licence"]?.ruling).toBeUndefined();
    expect(st.floor["licence"]?.value).not.toBe("needs none");
  });
});
