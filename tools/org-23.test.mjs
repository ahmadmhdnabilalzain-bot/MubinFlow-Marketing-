// The organisation of 23 agents (owner, 25 December 2026): the chart,
// no agent checking its own work, the removed seats named nowhere, and
// an agent the chart does not hold refused.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { MarketingAgentId, marketingArtifact }
  from "../packages/contract/src/index.ts";
import { z } from "../packages/contract/node_modules/zod/index.js";
import { goneLines, LISTED, namesGone, textOf }
  from "./lib/gone-names.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "..");
const json = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
const org = json("org/org.json");
const artifacts = json("org/artifacts.json").artifacts;

const IDS = `account-manager arabic-editor client-onboarding copywriter
creative-director cro-specialist film-editor film-producer
generation-specialist graphic-designer gulf-reader logo-designer
managing-director marketing-analyst marketing-strategist
operations-manager performance-lead ppc-specialist project-manager
quality-reviewer seo-specialist social-media-manager web-developer`
  .split(/\s+/);

const tracked = () => execFileSync("git", ["ls-files", "-z"],
  { cwd: ROOT, maxBuffer: 1 << 28 }).toString().split("\0").filter(Boolean)
  .filter((f) => !f.startsWith("docs/history/chat-")
    && fs.existsSync(path.join(ROOT, f)));

const fileText = (f) => textOf(f, fs.readFileSync(path.join(ROOT, f)));

test("the chart holds exactly these agents, one tree", () => {
  const ids = org.agents.map((a) => a.id);
  assert.deepEqual([...ids].sort(), [...IDS].sort());
  const by = new Map(org.agents.map((a) => [a.id, a]));
  const reached = new Set();
  const walk = (id) => {
    assert.ok(!reached.has(id), `${id} is reached twice`);
    reached.add(id);
    for (const m of by.get(id).manages) {
      assert.equal(by.get(m).reportsTo, id, `${m} reports elsewhere`);
      walk(m);
    }
  };
  walk("managing-director");
  assert.equal(reached.size, ids.length);
});

test("no document's maker reviews, signs or approves it", () => {
  assert.ok(artifacts.length > 0, "no documents to check");
  for (const a of artifacts) {
    const checkers = [...(a.reviewers ?? []), a.signOff, a.approval?.by];
    assert.ok(!checkers.includes(a.producer),
      `${a.id}: ${a.producer} checks its own work`);
    assert.ok(![a.consumers].flat().includes(a.producer),
      `${a.id}: ${a.producer} is among its own consumers`);
  }
});

test("the finder of removed seats sees ids, titles and Arabic", () => {
  const sample = [["so", "und"].join(""), ["desig", "ner"].join("")];
  const ar = [["مد", "ير"].join(""), ["المج", "تمع"].join("")];
  for (const s of [sample.join("-"), sample.join(" ").toUpperCase(),
    sample.join("_"), ar.join(" ")]) {
    assert.ok(namesGone(`ask the ${s} now`), s);
  }
  // a software phrase passes in the file that lists it, and nowhere else
  const file = "docs/standards/app-look-owner.md";
  const thread = LISTED.get(file)[0];
  assert.ok(!namesGone(thread, file), thread);
  assert.ok(namesGone(thread, "docs/standards/other.md"), thread);
  assert.ok(!namesGone("the film editor grades, mixes and composites"));
});

test("no file or path names a removed seat", () => {
  const found = [];
  for (const f of tracked()) {
    if (namesGone(f, f)) found.push(f);
    for (const n of goneLines(fileText(f), f)) found.push(`${f}:${n}`);
  }
  assert.equal(found.length, 0, `${found.length} places, the first:\n${
    found.slice(0, 60).join("\n")}`);
});

// Keys under which org data names an agent, and the words allowed there
// that are not agents.
const KEYS = new Set(["agent", "producer", "consumers", "reviewers",
  "signOff", "reportsTo", "manages", "heldBy", "owner", "seat", "lead"]);
// "writer" and "arabic-second" are the two passes of the Arabic gate,
// and "lead" is the session that leads the build: none is an agent.
const PEOPLE = new Set(["all", "client", "person", "owner", "writer",
  "arabic-second", "lead"]);

function agentValues(value, key, out) {
  if (Array.isArray(value)) value.forEach((v) => agentValues(v, key, out));
  else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) agentValues(v, k, out);
  } else if (KEYS.has(key) && typeof value === "string"
    && /^[a-z]+(-[a-z]+)*$/.test(value)) out.push([key, value]);
  return out;
}

test("every agent id in the org data is on the chart", () => {
  const bad = [];
  for (const f of tracked().filter((x) => /^org\/.*\.json$/.test(x))) {
    for (const [k, v] of agentValues(json(f), "", [])) {
      // in the SEO matrix "heldBy" names the rival who holds a keyword
      if (k === "heldBy" && f !== "org/packs.json") continue;
      if (!IDS.includes(v) && !PEOPLE.has(v)) bad.push(`${f} ${k}: ${v}`);
    }
  }
  assert.deepEqual([...new Set(bad)], []);
  const dirs = fs.readdirSync(path.join(ROOT, "agents"),
    { withFileTypes: true }).filter((d) => d.isDirectory());
  assert.deepEqual(dirs.map((d) => d.name).sort(), [...IDS].sort());
  for (const k of Object.keys(json("org/runtime.json").agents ?? {})) {
    assert.ok(IDS.includes(k), `org/runtime.json: ${k}`);
  }
});

test("no file counts the old number of agents", () => {
  const old = /\b(31|thirty-one)[ -](agents?|ids|seats|roles)\b/i;
  const found = tracked().filter((f) => old.test(fileText(f)));
  assert.deepEqual(found, []);
});

test("an agent the chart does not hold is refused", () => {
  const ghost = "ghost-writer";
  assert.ok(!MarketingAgentId.safeParse(ghost).success);
  const Doc = marketingArtifact("client-brief", z.object({ x: z.string() }));
  const doc = { envelope: { artifact: "client-brief", author: ghost,
    client: "Test Clinic", date: "2026-12-06", status: "draft", version: 1,
    builtFrom: [], reviews: [{ by: ghost, date: "2026-12-06",
      verdict: "agree" }], openItems: [],
    handOff: [{ to: ghost, next: "Review" }] }, body: { x: "y" } };
  const r = Doc.safeParse(doc);
  assert.ok(!r.success);
  const at = r.error.issues.map((i) => i.path.join("."));
  for (const p of ["envelope.author", "envelope.reviews.0.by",
    "envelope.handOff.0.to"]) assert.ok(at.includes(p), p);
});
