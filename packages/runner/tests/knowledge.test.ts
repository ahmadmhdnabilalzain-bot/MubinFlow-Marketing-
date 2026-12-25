import {
  cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { indexText } from "../../../tools/lib/knowledge-index.mjs";
import { readAgentFile } from "../src/definition";
import { Knowledge, KnowledgeRefusal, packSections } from "../src/knowledge";
import { PackAccess } from "../src/packs";
import { stepPreload } from "../src/preload";
import { buildFullSystemPrompt, buildSystemPrompt } from "../src/prompt";
import { sessionTools } from "../src/tools";
import { ROOT, TASK, fakeHost, make, scripted } from "./kit";

const agents = readdirSync(path.join(ROOT, "agents")).sort();
// Why 6,500: the longest lean prompt today is about 5,500 characters;
// this leaves about 1,000 for growth, and stays four times under the
// shortest earlier prompt (about 22,000).
const CEILING = 6_500;

describe("the lean prompt (LEDGER 4lp)", () => {
  it.each(agents)("keeps %s under the ceiling and 4x under the old one",
    (id) => {
      const a = readAgentFile(ROOT, id);
      const lean = buildSystemPrompt(a).length;
      expect(lean).toBeLessThanOrEqual(CEILING);
      expect(lean * 4).toBeLessThanOrEqual(buildFullSystemPrompt(a).length);
    });
  it("keeps the role, protocol, hard rules and never lists only", () => {
    const s = buildSystemPrompt(readAgentFile(ROOT, "copywriter"));
    for (const h of ["## Your role", "## Core protocol", "## Hard rules",
      "### Never, for your role"]) expect(s).toContain(h);
    for (const h of ["### Artifacts you produce", "## Owner rules",
      "### Action classes you own", "## Protocol digest"]) {
      expect(s).not.toContain(h);
    }
  });
  it("refuses an agent file made before the lean sections", () => {
    const a = readAgentFile(ROOT, "copywriter");
    expect(() => buildSystemPrompt({ ...a, body: "## Your role\n- x" }))
      .toThrow(/run npm run gen/);
  });
});

describe("knowledge_search", () => {
  it.each(agents)("is a tool of %s whatever its file lists", (id) => {
    const a = readAgentFile(ROOT, id);
    expect(sessionTools({ ...a, builtIn: [] }).map((t) => t.name))
      .toContain("knowledge_search");
  });
  it("finds a file by other words than its own", () => {
    const a = readAgentFile(ROOT, "project-manager");
    const k = new Knowledge(ROOT, a.packs, a.body);
    const out = k.search("once the site is published, how long must the "
      + "nominated people stay reachable if something breaks");
    expect(out).toMatch(/project-manager\/checklists\/go-live\.md:\d+-\d+/);
    expect(k.filesHit()).toContain("project-manager/checklists/go-live.md");
  });
  it("reaches the role file, which holds what the prompt left out", () => {
    const a = readAgentFile(ROOT, "web-developer");
    const out = new Knowledge(ROOT, a.packs, a.body)
      .search("which artifacts do you produce and who signs them off");
    expect(out).toContain("my-role/role.md");
  });
  it("answers through the one door and records the files", async () => {
    const s = scripted(async (r) => {
      const a = await r.dispatch("knowledge_search", { query:
        "how many hours must named agents be available after go-live" });
      expect(a.text).toContain("go-live.md");
      const none = await r.dispatch("knowledge_search", { query: " " });
      expect(none.text).toContain("needs a query");
      const bad = await r.dispatch("knowledge_search", { query: "x",
        skill: "no-such-skill" });
      expect(bad.text).toContain("no such skill");
    });
    const { runner, events } = make(s);
    await runner.run(TASK.client, { task: { ...TASK,
      agent: "project-manager", artifact: "website-launch" },
    tools: fakeHost().host });
    const end = events.find((e) => e.kind === "end");
    expect(end).toMatchObject({ knowledgeHits: expect.arrayContaining([
      "project-manager/checklists/go-live.md"]) });
  });
});

describe("the index follows the files", () => {
  function tiny() {
    const root = mkdtempSync(path.join(tmpdir(), "know-"));
    mkdirSync(path.join(root, "skills/a"), { recursive: true });
    mkdirSync(path.join(root, "knowledge-index"));
    const dir = path.join(root, "skills/a");
    writeFileSync(path.join(dir, "SKILL.md"), "# A\n\n## Rule\nNever x.\n");
    const write = () => writeFileSync(path.join(root,
      "knowledge-index/a.json"), indexText("a", new Map([["SKILL.md",
        readFileSync(path.join(dir, "SKILL.md"), "utf8")]])));
    write();
    return { root, dir, write };
  }
  it("cuts a pack into sections from the index", () => {
    const t = tiny();
    const s = packSections(t.root, { id: "a", dir: t.dir });
    expect(s.map((x) => x.heading)).toEqual(["A", "Rule"]);
    expect(s[1]).toMatchObject({ path: "a/SKILL.md", start: 3, end: 4 });
  });
  it("refuses a file that changed since the index was written", () => {
    const t = tiny();
    writeFileSync(path.join(t.dir, "SKILL.md"), "# A\n\n## Rule\nNever y.\n");
    expect(() => packSections(t.root, { id: "a", dir: t.dir }))
      .toThrow(KnowledgeRefusal);
    t.write();
    expect(packSections(t.root, { id: "a", dir: t.dir })).toHaveLength(2);
  });
  it("refuses a pack that has no index", () => {
    const t = tiny();
    cpSync(t.dir, path.join(t.root, "skills/b"), { recursive: true });
    expect(() => packSections(t.root, { id: "b", dir: path.join(t.root,
      "skills/b") })).toThrow(/no knowledge index for b/);
  });
});

// The artifacts of the website job, by their producer (org/artifacts.json).
const WEBSITE_PATH = ["client-brief", "assessment-website",
  "research-dossier", "marketing-strategy", "brand-guidelines",
  "creative-direction", "website-brief", "website-concept",
  "website-concept-pictures", "website-copy", "website-visuals",
  "website-design", "website-motion", "website-build", "website-launch"];
const RULEISH = new RegExp("\\[from [^\\]]*(rule|check|never|avoid|must|"
  + "guide|bar|before|standard|gate|quality|premium|minimum)", "i");
const arts = (JSON.parse(readFileSync(path.join(ROOT, "org/artifacts.json"),
  "utf8")) as { artifacts: { id: string; name: string; stage: string;
  producer: string }[] }).artifacts;

describe("the preload of a step", () => {
  it.each(WEBSITE_PATH)("gives %s's producer rules labelled by file", (id) => {
    const art = arts.find((a) => a.id === id)!;
    const a = readAgentFile(ROOT, art.producer);
    const k = new Knowledge(ROOT, a.packs, a.body);
    const text = stepPreload(k, { ...TASK, agent: art.producer as never,
      artifact: id as never }, art);
    expect(text).toContain("Rules and do's and don'ts for this step");
    const labels = [...text.matchAll(/^\[from ([^\]:]+):(\d+)-(\d+)/gm)];
    expect(labels.length).toBeGreaterThanOrEqual(2);
    // every label names a real file of the agent's packs or role file
    for (const [, file, , end] of labels) {
      const [pack, ...rest] = (file as string).split("/");
      if (pack === "my-role") continue;
      const dir = a.packs.find((p) => p.id === pack)?.dir;
      expect(dir, file).toBeDefined();
      // the section is given whole, to its last line (LEDGER 4za)
      const lines = readFileSync(path.join(dir!, rest.join("/")), "utf8")
        .split("\n").slice(0, Number(end));
      const last = lines.reverse().find((l) => l.trim() !== "")!;
      expect(text, file).toContain(last.trim());
    }
    // at least one section is a rule, checklist or never list
    expect(text).toMatch(RULEISH);
  });
  it("puts the preload in the first message the model gets", async () => {
    const s = scripted(async () => undefined);
    const { runner } = make(s);
    await runner.run(TASK.client, { task: { ...TASK, agent: "copywriter",
      artifact: "website-copy" }, tools: fakeHost().host });
    expect(s.seen[0]!.first).toContain("Rules and do's and don'ts");
    expect(s.seen[0]!.first).toContain("to do:");
  });
});

describe("the door's text and the prompt cache (LEDGER 4tz)", () => {
  it("puts this call's passages in front of the message, not the system",
    async () => {
      const { knowledgeMessage, knowledgeSystem } = await import("../src");
      const k = { prefix: "RULES", tail: "PACKS", passageBlock: "## P\nx" };
      expect(knowledgeMessage("hello", k)).toBe("## P\nx\n\nhello");
      expect(knowledgeMessage("hello", { passageBlock: "" })).toBe("hello");
      expect(knowledgeSystem("S", k)).not.toContain("## P");
      expect(knowledgeSystem("S", k)).toBe(knowledgeSystem("S",
        { ...k, passageBlock: "## Q\ny" }));
    });
});

describe("a pack search with more hits than one answer holds", () => {
  it("says how many more lines match", async () => {
    const a = await readAgentFile(ROOT, TASK.agent);
    const hits = new PackAccess(a.packs, a.body).grep(".");
    expect(hits).toHaveLength(101);
    expect(hits.at(-1)).toMatch(/^\[\d+ more lines match: /);
  });
});
