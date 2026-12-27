import { marketingTalkMemory } from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import { readPanel } from "../src";
import { riskHits } from "../src/risk";
import {
  back, finding, pass, PIECE, recorded, same, who, type Script,
} from "./kit";

const o = (script: Script, extra = {}) => ({
  client: "demo", session: recorded(script), model: "m-test",
  now: () => new Date("2026-12-11T10:00:00Z"), ...extra });

const allPass: Script = (w) => w === "back-translation" ? back()
  : w === "compare" ? same : pass;

describe("panel", () => {
  it("passes when all three pass and nothing drifts", async () => {
    const r = await readPanel(PIECE, o(allPass));
    expect(r.status).toBe("passed");
    expect(r.rounds).toBe(1);
    expect(r.records.map((x) => x.reader).sort()).toEqual(
      ["back-translation", "compare", "editor", "gulf"]);
    expect(r.records.every((x) => x.model === "m-test"
      && x.at === "2026-12-11T10:00:00.000Z" && x.costMicros === 100))
      .toBe(true);
    expect(r.costMicros).toBe(400);
  });

  it("is blind: no reader sees another answer or an author", async () => {
    const op = o(allPass);
    await readPanel({ ...PIECE, brandSheet: "SHEET" }, op);
    const seen = op.session.seen;
    for (const r of seen) {
      expect(r.first).not.toMatch(/passed|verdict|written by/i);
      if (who(r) === "compare") {
        expect(r.first).not.toMatch(/[؀-ۿ]/);
      }
    }
    const by = (n: string) => seen.find((r) => who(r) === n)!;
    expect(by("editor").first).toContain("SHEET");
    expect(by("gulf").first).not.toContain("SHEET");
    expect(by("editor").system).toContain("arabic-editor");
    expect(by("gulf").system).toContain("gulf-reader");
    expect(by("back-translation").first).not.toContain(PIECE.intent);
  });

  it("one unsure returns findings; no writer means refusal", async () => {
    const s: Script = (w) => w === "gulf"
      ? { verdict: "unsure", words: "Unsure.", findings: [finding()] }
      : allPass(w, 1,
        undefined as never);
    const r = await readPanel(PIECE, o(s));
    expect(r.status).toBe("refused");
    expect(r.findings).toHaveLength(1);
  });

  it("disagreement then a rewrite that passes", async () => {
    const s: Script = (w, n) => w === "editor" && n === 1
      ? { verdict: "failed", words: "Stiff.", findings: [finding()] }
      : allPass(w, n, undefined as never);
    let got: unknown;
    const r = await readPanel(PIECE, o(s, { rewrite: async (_p: unknown,
      b: unknown) => { got = b; return { words: "I changed it.",
        lines: ["أهلاً بكم", PIECE.lines[1]] }; } }));
    expect(r.status).toBe("passed");
    expect(r.rounds).toBe(2);
    expect(r.lines[0]).toBe("أهلاً بكم");
    expect((got as { findings: unknown[] }).findings).toHaveLength(1);
  });

  it("three failed rewrites then refusal with the findings", async () => {
    const s: Script = (w, n) => w === "editor"
      ? { verdict: "failed", words: "Stiff.",
        findings: [finding("none", 2, "قهوة")] }
      : allPass(w, n, undefined as never);
    let writes = 0;
    const r = await readPanel(PIECE, o(s, { rewrite: async () => {
      writes++; return { words: "I changed it.",
        lines: [`أهلاً ${writes}`, PIECE.lines[1]!] };
    } }));
    expect(r.status).toBe("refused");
    expect(writes).toBe(3);
    expect(r.rounds).toBe(4);
    expect(r.findings).toHaveLength(1);
  });

  it("drift fails a piece the readers all passed", async () => {
    const s: Script = (w) => w === "compare"
      ? { drift: true, points: [{ english: "Welcome", problem: "added" }] }
      : w === "back-translation" ? back() : pass;
    const r = await readPanel(PIECE, o(s));
    expect(r.status).toBe("refused");
    expect(r.findings[0]!.problem).toBe("added");
  });

  it("a risky word is refused without a model call", async () => {
    const op = o(allPass);
    const r = await readPanel({ ...PIECE, lines: ["قهوة تشفي الأمراض",
      "علاج طبيعي للصداع"] }, op);
    expect(r.status).toBe("refused-risky");
    expect(r.risks.some((x) => x.risk === "health" && x.line === 2))
      .toBe(true);
    expect(op.session.seen).toHaveLength(0);
  });

  it("a reader flagging a risk class refuses too", async () => {
    const s: Script = (w, n) => w === "gulf"
      ? { verdict: "failed", words: "Stiff.",
        findings: [finding("religious")] }
      : allPass(w, n, undefined as never);
    const r = await readPanel(PIECE, o(s, { rewrite: async () =>
      ({ lines: [], words: "I changed it." }) }));
    expect(r.status).toBe("refused-risky");
    expect(r.risks).toEqual([{ risk: "religious", line: 1,
      span: "مرحباً", by: "gulf" }]);
  });

  it("a malformed answer is a failed reading, retried once", async () => {
    const s: Script = (w, n) => w === "editor" && n === 1
      ? { verdict: "great" } : allPass(w, n, undefined as never);
    const r = await readPanel(PIECE, o(s));
    expect(r.status).toBe("passed");
    const ed = r.records.filter((x) => x.reader === "editor");
    expect(ed.map((x) => x.ok)).toEqual([false, true]);
    expect(ed[0]!.error).toMatch(/not the asked shape/);
  });

  it("two malformed answers stand as a failed reading", async () => {
    const s: Script = (w, n) => w === "gulf" ? "none"
      : allPass(w, n, undefined as never);
    const r = await readPanel(PIECE, o(s));
    expect(r.status).toBe("refused");
    expect(r.records.filter((x) => x.reader === "gulf")).toHaveLength(2);
  });

  it("a quote that is not in the line is malformed", async () => {
    const s: Script = (w, n) => w === "editor"
      ? { verdict: "failed", words: "Stiff.",
        findings: [finding("none", 1, "ليس هنا")] }
      : allPass(w, n, undefined as never);
    const r = await readPanel(PIECE, o(s));
    const ed = r.records.filter((x) => x.reader === "editor");
    expect(ed.every((x) => !x.ok)).toBe(true);
    expect(ed[0]!.error).toMatch(/not in that line/);
  });
});

describe("risk words", () => {
  it("match across marks and prefixes, not inside other words", () => {
    expect(riskHits(["بالعلاج"])[0]?.risk).toBe("health");
    expect(riskHits(["الشَّيْخ"])[0]?.risk).toBe("royal");
    expect(riskHits(["له قهوة"])).toEqual([]);
    expect(riskHits(["مرحباً بكم"])).toEqual([]);
  });
  it("lets fixed ordinary phrases through", () => {
    const ok = ["مكتبنا في شارع الشيخ زايد", "إن شاء الله نراكم",
      "ما شاء الله على الجودة", "أخبار الوطن العربي", "رمضان كريم",
      "عيد مبارك وكل عام وأنتم بخير", "صيدلية الدواء في دبي"];
    for (const t of ok) expect(riskHits([t])).toEqual([]);
  });

  it("still refuses the same words outside the fixed phrases", () => {
    expect(riskHits(["قابلنا الشيخ زايد"])[0]?.risk).toBe("royal");
    expect(riskHits(["الله يحميك"])[0]?.risk).toBe("religious");
    expect(riskHits(["نحمي الوطن"])[0]?.risk).toBe("national");
    expect(riskHits(["شارع الشيخ زايد وصاحب السمو"])
      .map((h) => h.risk)).toContain("royal");
  });

  it("refuses health claims but not a plain noun", () => {
    expect(riskHits(["عسلنا يعالج الربو"])[0]?.risk).toBe("health");
    expect(riskHits(["هذا يشفي الجروح"])[0]?.risk).toBe("health");
    expect(riskHits(["دواء سحري للجميع"])[0]?.risk).toBe("health");
    expect(riskHits(["صيدلية الدواء"])).toEqual([]);
  });

});

describe("one piece's talk is not another's", () => {
  it("keeps two pieces of one kind apart on one shelf", async () => {
    const talks = marketingTalkMemory();
    const bad = () => recorded((w) => w === "back-translation" ? back()
      : w === "compare" ? same : w === "editor"
        ? { verdict: "failed", words: "Stiff.", findings: [finding()] } : pass);
    const read = (matter: string) => readPanel(PIECE, { client: "demo",
        session: bad(),
      model: "m", talks, matter,
      rewrite: async () => ({ lines: PIECE.lines, words: "I changed it." }) });
    const one = await read("post-1");
    const two = await read("post-2");
    expect(two.talks.map((t) => t.id)).not.toEqual(one.talks.map((t) => t.id));
  });
});

describe("the writer's answer in a reader's talk", () => {
  const once: Script = (w, n) => w === "editor" && n === 1
    ? { verdict: "failed", words: "Stiff.", findings: [finding()] }
    : allPass(w, n, undefined as never);
  const WORDS = "I took the stiff greeting out.";
  const LINES = ["أهلاً بكم", PIECE.lines[1]!];

  it("is the writer's own words from its rewrite", async () => {
    const r = await readPanel(PIECE, o(once, {
      rewrite: async () => ({ lines: LINES, words: WORDS }) }));
    const t = r.talks.find((x) => x.id.endsWith(":editor"))!;
    expect(t.turns!.find((x) => x.kind === "answer")!.text).toBe(WORDS);
    expect(r.status).toBe("passed");
  });
  it("refuses a rewrite that says nothing", async () => {
    const r = await readPanel(PIECE, o(once, {
      rewrite: async () => ({ lines: LINES, words: " " }) }));
    expect(r.status).toBe("refused");
    expect(r.lines).toEqual(PIECE.lines);
    expect(r.talks.flatMap((t) => t.turns ?? [])
      .filter((x) => x.kind === "answer")).toEqual([]);
  });
});

describe("the reader's words in its talk", () => {
  const WORDS = "The greeting reads naturally now.";
  const script = (words?: string): Script => (w, n) => {
    if (w === "editor" && n === 1) {
      return { verdict: "failed", findings: [finding()], words: "Stiff." };
    }
    if (w === "editor") {
      return { verdict: "passed", findings: [],
        ...(words === undefined ? {} : { words }) };
    }
    return allPass(w, n, undefined as never);
  };
  const run = (s: Script) => readPanel(PIECE, o(s, { rewrite: async () =>
    ({ lines: PIECE.lines, words: "I changed it." }) }));

  it("confirms in the reader's own words", async () => {
    const r = await run(script(WORDS));
    const t = r.talks.find((x) => x.id.endsWith(":editor"))!;
    expect(t.turns!.find((x) => x.kind === "confirm")!.text).toBe(WORDS);
    expect(r.status).toBe("passed");
  });
  it("takes a reading with no words as no reading", async () => {
    const r = await run(script());
    expect(r.status).toBe("refused");
    expect(r.talks.flatMap((t) => t.turns ?? [])
      .filter((x) => x.kind === "confirm")).toEqual([]);
  });
});

describe("what a reader's talk files under the reader's name", () => {
  const bad: Script = (w, n) => w === "editor"
    ? { verdict: "failed", words: n === 1 ? "Stiff." : "Still stiff.",
      findings: n === 1 ? [finding()] : [] }
    : allPass(w, n, undefined as never);
  it("its own words; the code's labels only as events", async () => {
    const r = await readPanel(PIECE, o(bad, { rewrite: async () =>
      ({ lines: PIECE.lines, words: "I changed it." }) }));
    const turns = r.talks.find((x) => x.id.endsWith(":editor"))!.turns!;
    const said = turns.filter((x) => x.by === "arabic-editor"
      && (x.kind === "ask" || x.kind === "again")).map((x) => x.text);
    expect(said.slice(0, 2)).toEqual(["Stiff.", "Still stiff."]);
    const events = turns.filter((x) => x.kind === "event")
      .map((x) => x.text);
    expect(events).toContain("line 1: p");
    expect(events).toContain("verdict failed");
  });
});
