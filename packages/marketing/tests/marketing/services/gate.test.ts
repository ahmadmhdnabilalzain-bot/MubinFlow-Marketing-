import { describe, expect, it } from "vitest";
import { pointedSeats }
  from "../../../../../tools/lib/points-testkit.mjs";
import type { SessionRequest } from "@payroll/marketing-runner";
import {
  marketingGate, GATE_NO_MODEL,
} from "../../../src/marketing/services/gate";
import type { GatePiece } from "../../../src/marketing/services/gate-types";

const AR = ["مرحباً بكم في مقهانا", "قهوة طازجة كل صباح"];
const base: GatePiece = { client: "demo", id: "p1", kind: "text", lines: AR,
  audience: "Residents of Dubai", channel: "Instagram caption",
  intent: "Welcome visitors; fresh coffee every morning." };
const pass = { verdict: "passed", findings: [], words: "Fine." };
const english = ["Welcome to our cafe", "Fresh coffee every morning"];
const MARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">`
  + `<g fill="#0a3d62"><rect x="10" y="60" width="22" height="30"/>`
  + `<rect x="39" y="38" width="22" height="52"/>`
  + `<rect x="68" y="12" width="22" height="78"/></g></svg>`;

/** A recorded session: answers by reader name, or a logo viewer. */
function session(over: { risky?: boolean; bad?: boolean; name?: string } = {}) {
  const asked: SessionRequest[] = [];
  return { asked, run: async (r: SessionRequest) => {
    asked.push(r);
    const w = /^Reader: (\S+)/.exec(r.system)?.[1];
    if (w) {
      const f = over.risky ? [{ line: 1, span: "مرحباً", problem: "p",
        fix: "f", risk: "legal" }] : [];
      const verdict = over.bad ? "failed" : over.risky ? "failed" : "passed";
      const a = w === "compare" ? { drift: false, points: [] }
        : w === "back-translation" ? { ...pass, verdict, findings: f, english }
          : { ...pass, verdict, findings: f };
      await r.dispatch(w === "compare" ? "submit_comparison"
        : "submit_reading", a);
    } else {
      await r.dispatch("see_mark", {});
      await r.dispatch("submit_reading", { name: over.name ?? "bars",
        sector: "finance", feeling: ["solid", "a", "b"] });
    }
    return { reason: "finished" as const, turns: 1, costMicros: 10,
      usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
  } };
}

describe("the release gate", () => {
  it("passes Arabic text that all readers pass, and records it", async () => {
    const r = await marketingGate(base, { session: session() });
    expect(r.status).toBe("released");
    expect(r.records.map((x) => [x.check, x.verdict]))
      .toEqual([["reader-panel", "passed"]]);
  });
  it("has nothing to check on English text", async () => {
    const r = await marketingGate({ ...base, lines: ["Hello"] }, {});
    expect(r).toMatchObject({ status: "released", records: [] });
  });
  it("holds with no model: nothing is decided", async () => {
    const r = await marketingGate(base, {});
    expect(r).toMatchObject({ status: "held", held: GATE_NO_MODEL });
    expect(r.records).toEqual([]);
  });
  it("refuses risky wording, leaves it out, tells the client", async () => {
    const s = session({ risky: true });
    const r = await marketingGate(base, { session: s,
      rewrite: async (p) => ({ lines: p.lines, words: "I changed it." }) });
    expect(r.status).toBe("left-out");
    expect(r.records.some((x) => x.verdict === "refused-risky")).toBe(true);
    expect(r.clientNote).toContain("Checked by automated readers");
  });
  it("gives the writer the findings once more, then passes", async () => {
    let calls = 0;
    const bad = session({ bad: true }), good = session();
    const r = await marketingGate(base, {
      session: { run: (q) => (calls ? good : bad).run(q) },
      rewrite: async (p) => { calls++;
        return { lines: p.lines, words: "I changed it." }; } });
    expect(calls).toBe(1);
    expect(r.status).toBe("released");
  });
  for (const stands of [true, false]) {
    it(`takes a ruling that the piece ${stands ? "stands" : "does not"}`,
      async () => {
        const notes: string[][] = [], old: string[][] = [];
        const ruler = pointedSeats({ rule: async () => ({ stands,
          words: "Say it in plain words." }),
        have: async () => ({ confirmed: true, words: "I have it." }) });
        const bad = session({ bad: true });
        const r = await marketingGate(base, { session: bad, ruler,
          rewrite: async (p, back) => {
            old.push(p.lines);
            notes.push(back.notes);
            return { lines: p.lines, words: "I changed it." };
          } });
        expect(r.status).toBe(stands ? "released" : "left-out");
        // only a text that does not stand is sent back with the ruling
        expect(notes.at(-1)!.join()).toEqual(expect.stringContaining(
          stands ? "" : "Say it in plain words."));
        // beside the words it is to change
        expect(old.at(-1)!.length).toBeGreaterThan(0);
        expect(old.at(-1)).toEqual(old[0]);
      });
  }
  it("leaves out text the readers still fail after the rewrite",
    async () => {
      let calls = 0;
      const r = await marketingGate(base, { session: session({ bad: true }),
        rewrite: async (p) => { calls++;
        return { lines: p.lines, words: "I changed it." }; } });
      expect(calls).toBeGreaterThan(0);
      expect(r.status).toBe("left-out");
    });
  it("holds a rendered piece whose machine read-back is unsure",
    async () => {
      const r = await marketingGate({ ...base, kind: "image" }, {
        session: session(),
        checkRender: async () => ({ verdict: "unsure",
          reasons: ["read-back did not run"] }) });
      expect(r.status).toBe("held");
      expect(r.records.map((x) => x.check))
        .toEqual(["reader-panel", "arabic-check"]);
    });
  it("leaves out a rendered piece the machine check fails", async () => {
    const r = await marketingGate({ ...base, kind: "page" }, {
      session: session(), checkRender: async () => ({ verdict: "failed",
        reasons: ["1 error finding(s)"] }) });
    expect(r.status).toBe("left-out");
  });
  it("fails a logo the strangers cannot read", async () => {
    const logo: GatePiece = { ...base, kind: "logo", lines: [], svg: MARK,
      brief: { name: "Bars", sector: "finance", feelings: ["solid"] } };
    const r = await marketingGate(logo, { session: session({ name: "zzz" }),
      model: "fake", readBack: async () => "BARS" });
    expect(r.status).toBe("left-out");
    expect(r.records[0]).toMatchObject({ check: "stranger-test",
      verdict: "failed" });
    expect(r.clientNote).toContain("automated readers");
  });
  it("passes a logo the strangers read", async () => {
    const logo: GatePiece = { ...base, kind: "logo", lines: [], svg: MARK,
      brief: { name: "Bars", sector: "finance", feelings: ["solid"] } };
    const r = await marketingGate(logo, { session: session(),
      model: "fake", readBack: async () => "BARS" });
    expect(r.status).toBe("released");
  });
  it("holds a logo with no model", async () => {
    const logo: GatePiece = { ...base, kind: "logo", lines: [], svg: MARK,
      brief: { name: "Bars", sector: "finance", feelings: ["solid"] } };
    expect((await marketingGate(logo, {})).held).toBe(GATE_NO_MODEL);
  });
});
