// SEO-L3: the month report reads its figures; it never makes them up.
// Search Console is read when the client has connected it (the stand-in
// here answers as the connect-google reader does); the AI-answer check
// asks the model, through the door, the questions agreed in the brief.
import { describe, expect, it } from "vitest";
import {
  newSearchOrder,
} from "@payroll/marketing-worker-service";
import {
  agreedQuestions, namedIn, reportFacts, searchDoors, type Ask, type GscDoor,
} from "../src";
import { figuresOf } from "../../worker-service/src/search-report";

const brief = { sector: "food", areas: ["dubai", "sharjah", "ajman"],
  goals: ["enquiries"] };
const order = (extra = {}) => ({ ...newSearchOrder("c1-2026-12-20-45d",
  "c1", "https://www.demobakery.ae/", true, brief), ...extra });
const NOW = () => "2027-01-10T08:00:00.000Z";

const gscAnswering = (rows: unknown[] | "fail") => {
  const seen: unknown[] = [];
  const door: GscDoor = {
    connected: async () => ({ property: "sc-domain:demobakery.ae" }),
    query: async (_c, q) => { seen.push(q);
      return rows === "fail" ? { ok: false, message: "denied" }
        : { ok: true, report: { rows } }; } };
  return { door, seen };
};

describe("Search Console in the month report", () => {
  it("reads clicks, impressions and position for the period", async () => {
    const g = gscAnswering([{ keys: [], clicks: 12, impressions: 340,
      ctr: 0.035, position: 8.4 }]);
    const f = await reportFacts({ ask: async () => "", now: NOW,
      gsc: g.door })(order());
    expect(f.searchConsole).toEqual({ state: "read", from: "2026-12-20",
      to: "2027-01-10", clicks: 12, impressions: 340, position: 8.4 });
    expect(g.seen).toEqual([expect.objectContaining({
      site: "sc-domain:demobakery.ae", startDate: "2026-12-20",
      endDate: "2027-01-10" })]);
  });
  it("says plainly when it is not connected, with no figure", async () => {
    const f = await reportFacts({ ask: async () => "", now: NOW })(order());
    expect(f.searchConsole).toEqual({ state: "not-connected" });
    const text = figuresOf(f);
    const line = text.en.split("\n")[0]!;
    expect(line).toContain("is not connected");
    expect(line).not.toMatch(/\d/);
  });
  it("shows no figure when the read fails", async () => {
    const f = await reportFacts({ ask: async () => "", now: NOW,
      gsc: gscAnswering("fail").door })(order());
    expect(f.searchConsole).toMatchObject({ state: "failed" });
    expect(figuresOf(f).en).toContain("could not be read");
  });
  it("is honest about a site with no searches yet", async () => {
    const f = await reportFacts({ ask: async () => "", now: NOW,
      gsc: gscAnswering([{ keys: [], clicks: 0, impressions: 0,
        ctr: 0 }]).door })(order());
    expect(figuresOf(f).en).toContain("not shown in any search");
  });
});

describe("the AI-answer check", () => {
  it("puts the agreed questions through the door and records naming",
    async () => {
      const asked: string[] = [];
      const ask: Ask = async (a) => { asked.push(a.task);
        return a.task.includes("Dubai") ? "Try Demo Bakery, or others."
          : "Several bakeries serve the area."; };
      const f = await reportFacts({ ask, now: NOW })(order());
      expect(asked).toHaveLength(3);
      expect(f.answers).toMatchObject({ state: "checked", asked: 3,
        named: 1, cap: 5 });
      expect(figuresOf(f).en).toContain("3 of your agreed questions");
    });
  it("is capped per month by the order's plan", async () => {
    let n = 0;
    const ask: Ask = async () => { n += 1; return "no"; };
    const f = await reportFacts({ ask, now: NOW })(order({
      plan: { answerChecks: 2 } }));
    expect(n).toBe(2);
    expect(f.answers).toMatchObject({ asked: 2, cap: 2 });
    n = 0;
    await reportFacts({ ask, now: NOW })(order({ plan: { answerChecks: 0 } }));
    expect(n).toBe(0);
  });
  it("records a failed door, not a made-up result", async () => {
    const ask: Ask = async () => { throw new Error("door shut"); };
    const f = await reportFacts({ ask, now: NOW })(order());
    expect(f.answers).toMatchObject({ state: "failed" });
    expect(figuresOf(f).en).toContain("could not be made");
  });
  it("derives the questions from the brief and reads names loosely",
    () => {
      expect(agreedQuestions(brief, 2)).toEqual([
        expect.stringContaining("in Dubai"),
        expect.stringContaining("in Sharjah")]);
      expect(namedIn("Try DEMO-bakery today", ["Demo Bakery"])).toBe(true);
      expect(namedIn("Try another", ["Demo Bakery"])).toBe(false);
    });
});

describe("the month report over the doors", () => {
  it("is written from the facts, asked once",
    async () => {
      const tasks: { role: string; task: string }[] = [];
      const ask: Ask = async (a) => { tasks.push(a); return a.role ===
        "marketing-analyst" ? "Month report." : "{}"; };
      const g = gscAnswering([{ keys: [], clicks: 3, impressions: 90,
        ctr: 0.03, position: 12.1 }]);
      const ports = searchDoors({ ask, out: "/tmp/sf", now: NOW,
        store: {} as never,
        gsc: g.door });
      const o = order();
      o.languages = ["en", "ar"];
      const first = await ports.facts!(o);
      o.facts = first;
      const before = tasks.length;
      expect(await ports.report!(o)).toContain("Month report.");
      expect(tasks.length - before).toBe(1);
      const rep = tasks.at(-1)!;
      expect(JSON.parse(rep.task).searchConsole).toMatchObject({
        clicks: 3, position: 12.1 });
      expect(JSON.parse(rep.task).answers).toMatchObject({
        state: "checked" });
    });
});

describe("the AI-answer check with a silent analyst", () => {
  const mute = [
    Object.assign(new Error("no line"), { noAnswer: true }),
    Object.assign(new Error("held for later"), { held: {} })];
  it("is no failed check: the report waits to ask again", async () => {
    for (const fault of mute) {
      const read = reportFacts({ now: NOW,
        ask: async () => { throw fault; } })(order());
      await expect(read).rejects.toBe(fault);
    }
  });
  it("one question left unanswered waits too, none is dropped",
    async () => {
      let n = 0;
      const ask: Ask = async () => {
        if (++n === 2) throw mute[0]!;
        return "Demo Bakery.";
      };
      await expect(reportFacts({ ask, now: NOW })(order()))
        .rejects.toBe(mute[0]);
    });
  it("a refused key or credit is no failed check either", async () => {
    const fault = Object.assign(new Error("no credit"), { account: true });
    await expect(reportFacts({ now: NOW,
      ask: async () => { throw fault; } })(order())).rejects.toBe(fault);
  });
  it("a real fault is still said as a failed check", async () => {
    const f = await reportFacts({ now: NOW,
      ask: async () => { throw new Error("broken"); } })(order());
    expect(f.answers).toEqual({ state: "failed", why: "broken" });
  });
});
