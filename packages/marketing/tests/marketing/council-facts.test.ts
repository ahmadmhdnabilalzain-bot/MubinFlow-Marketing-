// am-11: the fixed facts of a draft (the kept logo, the kept brand
// colours, the suite's product names) are set by code, not written by
// the model; the draft question states the hard limits of every field
// the model still writes, read from the schema.
import {
  MARKETING_SUITE_COMING_RULE, MARKETING_SUITE_LIVE_RULE,
  MarketingCouncilConceptBody, type MarketingCouncilInput,
} from "@payroll/contract";
import { describe, expect, it } from "vitest";
import {
  MARKETING_COUNCIL_PREFACE as PREFACE,
  MARKETING_COUNCIL_TASK_MAX as TASK_MAX,
  marketingCouncilQuestionAt as questionAt,
} from "../../src/marketing";
import {
  fillFacts, keepColours, suiteRecord,
} from "../../src/marketing/services/council-facts";
import { conceptLimits } from "../../src/marketing/services/council-limits";
import {
  COUNCIL_SYSTEM, draftPrompt, readConcepts,
} from "../../src/marketing/services/council-prompts";
import { draftOf, input } from "./council-kit";

const kept = { logo: "ink.svg", files: ["ink.svg", "paper.svg"],
  colours: ["0A0A0A", "5B6471"] };
const FAMILY = { products: [
  { id: "marketing", name: "MubinFlow Marketing", live: true },
  { id: "brokers", name: "MubinFlow Insurance Brokers", live: true },
  ...["one", "two", "three", "four", "five", "six"].map((n) => (
    { id: n, name: `Coming ${n}`, live: false }))],
screenOf: {} };
const fam: MarketingCouncilInput = { ...input, family: FAMILY };
const text = (edit: (c: Record<string, unknown>) => void) => {
  const c = JSON.parse(draftOf("alpha", 1)) as Record<string, unknown>;
  edit(c);
  return JSON.stringify({ concepts: [c, c] });
};
const read = (t: string, i = input) =>
  readConcepts(t, (c) => fillFacts(c, i, kept))[0]!;

describe("am-12: the palette is exactly the kept colours", () => {
  it("adds a kept colour the draft left out, drops the extras", () => {
    const d = read(text((c) => { c["palette"] = ["112233", "0A0A0A"]; }));
    expect(d.palette).toEqual(["0A0A0A", "5B6471"]);
  });
  it("keeps the model's order of the kept colours", () => {
    expect(keepColours(["5B6471", "ABCDEF", "0A0A0A"],
      ["0A0A0A", "5B6471"])).toEqual(["5B6471", "0A0A0A"]);
  });
  it("reads a colour written with # or in lower case", () => {
    expect(keepColours(["#5b6471", "112233", "445566"],
      ["5B6471", "0A0A0A"])).toEqual(["5B6471", "0A0A0A"]);
  });
  it("fills to two colours only when the brand has one", () => {
    expect(keepColours(["#5b6471", "112233", "445566"], ["5B6471"]))
      .toEqual(["5B6471", "112233"]);
  });
});

describe("am-12: the logo follows the ground", () => {
  const ground = (g: string, logo = "ink.svg") =>
    read(text((c) => { c["palette"] = [g, "5B6471"]; c["logo"] = logo; }))
      .logo;
  it("takes the dark-ground file on a dark ground", () => {
    expect(ground("0A0A0A")).toBe("paper.svg");
  });
  it("takes the ink file on a light ground", () => {
    expect(ground("F4F6F8", "paper.svg")).toBe("ink.svg");
  });
  it("keeps a stated ground over the palette order", () => {
    const d = read(text((c) => { c["ground"] = "F4F6F8";
      c["palette"] = ["0A0A0A", "5B6471"]; c["logo"] = "paper.svg"; }));
    expect(d.logo).toBe("ink.svg");
  });
  it("keeps the model's kept file when the ground is unknown", () => {
    expect(read(text((c) => { delete c["palette"]; c["logo"] = "paper.svg";
    })).logo).toBe("paper.svg");
  });
  it("sets the primary when unknown and the file is not kept", () => {
    expect(read(text((c) => { delete c["palette"]; c["logo"] = "new.svg";
    })).logo).toBe("ink.svg");
    expect(read(text((c) => { delete c["palette"]; delete c["logo"]; }))
      .logo).toBe("ink.svg");
  });
});

describe("am-11: the cites are ids of the core", () => {
  it("leaves out an id that is not an item of the core", () => {
    const d = read(text((c) => { c["cites"] = ["L1", "G52", "G1"]; }));
    expect(d.cites).toEqual(["L1", "G1"]);
  });
  it("keeps the first 12 of a list too long", () => {
    const ids = Array.from({ length: 15 }, (_, n) => `L${n + 1}`);
    const wide = { ...input, core: { ...input.core, ruleIds: ids } };
    const d = read(text((c) => { c["cites"] = ids; }), wide);
    expect(d.cites).toEqual(ids.slice(0, 12));
  });
});

describe("am-11: the suite is set from the order's record", () => {
  it("holds the live and coming names of the family record", () => {
    expect(suiteRecord(input)).toBeNull();
    const rec = suiteRecord(fam)!;
    expect(rec.live).toEqual(["MubinFlow Marketing",
      "MubinFlow Insurance Brokers"]);
    expect(rec.coming).toHaveLength(6);
  });
  it("replaces names the model wrote, and keeps its `how`", () => {
    const d = read(text((c) => { c["suite"] = { live: ["Made up"],
      coming: ["x".repeat(90)], how: "As a row" }; }), fam);
    expect(d.suite).toEqual({ live: suiteRecord(fam)!.live, next: [],
      coming: suiteRecord(fam)!.coming, how: "As a row" });
  });
  it("needs only `how` from the model", () => {
    const d = read(text((c) => { c["suite"] = { how: "A row" }; }), fam);
    expect(d.suite.live).toHaveLength(2);
  });
  it("never shows a not-yet-live product as live, and gives no names "
    + "for the sectors coming soon", () => {
    const rec = { ...input, suiteRecord: { live: ["Brokers"],
      next: ["Marketing"], coming: [], comingCount: 6 } };
    const d = read(text((c) => { c["suite"] = { live: ["Brokers",
      "Marketing", "Invented"], next: [], coming: ["Made Up"],
    how: "A row" }; }), rec);
    expect(d.suite).toEqual({ live: ["Brokers"], next: ["Marketing"],
      coming: [], comingCount: 6, how: "A row" });
    const p = draftPrompt(rec, kept, [], false, ["S1"], []);
    expect(p).toContain("not live yet Marketing; coming 6, no names");
  });
  it("is told to the model: the suite names are not asked", () => {
    const p = draftPrompt(fam, kept, [], false, ["S1"], []);
    expect(p).toContain("the council sets the names");
    expect(p).not.toMatch(/suite\.live 1 to 8/);
  });
});

describe("am-11: the draft question states the hard limits", () => {
  const shape = MarketingCouncilConceptBody.shape;
  it("reads each limit from the schema", () => {
    const l = conceptLimits(["logo"]);
    expect(l).toContain(`${shape.centralIdea.maxLength};`);
    expect(l).toContain(`${shape.lookAndFeel.maxLength};`);
    expect(l).toMatch(/suite\.live 1 to 8 items, 60 each/);
    expect(l).toMatch(/suite\.coming up to 12 items, 60 each/);
    expect(l).toMatch(/layout 3 to 20 items, 80 each/);
    expect(l).toMatch(/cites 1 to 12 items, 8 each/);
    expect(l).toMatch(/1500/);
    expect(l).not.toContain("logo");
  });
  it("is in the question a model without a record is asked", () => {
    const p = draftPrompt(input, kept, [], false, ["S1"], [])
      .replace(/\s+/g, " ");
    expect(p).toContain("Limits, counted");
    expect(p).toMatch(/suite\.live 1 to 8 items, 60 each/);
  });
  it("still fits the task limit on a real-length order", () => {
    const long = { ...kept, logo: "mubinflow-wordmark-ink.svg",
      files: ["mubinflow-wordmark-ink.svg", "mubinflow-wordmark-paper.svg",
        "favicon.svg", "app-icon-180.png"] };
    for (const i of [input, fam]) {
      for (const p of [
        draftPrompt(i, long, [], true, ["S1", "S2"], [["a", "b"], ["c"]]),
        draftPrompt(i, long, [], true, ["S1"], [["a"]], "avoid x")]) {
        const task = `${PREFACE}\n\n${p.slice(questionAt(p))}`;
        expect(task.length).toBeLessThanOrEqual(TASK_MAX - 20);
      }
    }
  });
});

describe("4px: the council is told the suite display rules", () => {
  const norm = (t: string) => t.replace(/\s+/g, " ");
  it("4px: the system prompt carries the coming-soon rule", () => {
    expect(norm(COUNCIL_SYSTEM)).toContain(MARKETING_SUITE_COMING_RULE);
    expect(norm(COUNCIL_SYSTEM)).toMatch(/"Coming soon" mark only/);
  });
  it("4px: the system prompt carries the live rule", () => {
    expect(norm(COUNCIL_SYSTEM)).toContain(MARKETING_SUITE_LIVE_RULE);
    expect(norm(COUNCIL_SYSTEM)).toMatch(/"Live" mark, stated in `suite/);
  });
});
