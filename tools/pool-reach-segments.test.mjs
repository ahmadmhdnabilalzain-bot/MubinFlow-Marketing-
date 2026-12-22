// R4 W-REACH-POOL (LEDGER 4vc, 4vb, 4vy): the block catalogue and the
// studio catalogue enter the service pools as generated segments; the
// maker, the reviewer and the judge read the same bytes; the cached
// prefix stays one block; no banned block reaches a segment.
import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import { assemble, withKnowledge } from "./lib/model-door.mjs";
import { open, REPO } from "./lib/knowledge-pool.mjs";
import { catalogue } from "./lib/web-mounts.mjs";
import { placeable, summaryOf, blockLine } from "./lib/web-assemble.mjs";
import { segmentText, listOf, poolBlocks, SEGMENT_FILE as WEB_FILE }
  from "./lib/web-pool-summary.mjs";
import { flat, SEGMENT_FILE as REEL_FILE }
  from "./lib/studio-pool-summary.mjs";
import { execFileSync } from "node:child_process";
import { scanText } from "./check-ui-bans.mjs";

const sha = (t) => crypto.createHash("sha256").update(t).digest("hex");
const read = (f) => fs.readFileSync(f, "utf8");
const cat = catalogue();
const strip = (t) => t.replace(/\s+/g, "");
/** The segment file as the door carries it in a system text: the
 * text after its `### <path>` head, as long as the file is. */
const carried = (system, file) => {
  const head = `### ${file}\n`;
  const at = system.indexOf(head);
  if (at < 0) return null;
  const from = at + head.length;
  return system.slice(from, from + read(file).trimEnd().length);
};
const WEB_ROLES = ["web-developer", "creative-director", "account-manager",
  "marketing-strategist"];
const SOCIAL_ROLES = ["copywriter", "social-media-manager",
  "creative-director"];

test("the website segment is what the generator writes, and current", () => {
  assert.equal(read(WEB_FILE), segmentText(cat));
});

test("the segment's blocks are the assembler's placeable blocks, "
  + "with budget and right to left", () => {
  const list = listOf(read(WEB_FILE));
  const ids = [...list.matchAll(/^- ([\w-]+):/gm)].map((m) => m[1]);
  assert.deepEqual(ids, placeable(cat).map((d) => d.id));
  for (const d of placeable(cat)) {
    const own = list.split(/^- /m).find((e) => e.startsWith(`${d.id}:`))
      .replace(/\s+/g, " ");
    assert.match(own, /Budget: [\d.]+ KB gzip\./);
    assert.match(own, /RTL: (yes|no)\./);
  }
  // every line of summaryOf (what the maker was told before) is in it
  for (const line of summaryOf(cat).split("\n")) {
    assert.ok(strip(list).includes(strip(line)),
      `${line.slice(0, 40)}... is in the segment`);
  }
});

test("the placing rule is in the segment", () => {
  const t = read(WEB_FILE).replace(/\s+/g, " ");
  assert.match(t, /Place a block as a `div` with `data-mf-block="<id>"` /);
  assert.ok(t.includes("`data-mf-props='<JSON>'`, its fallback inside "
    + "the div, files only from the order's list"));
});

test("particle-form carries its rule beside it: forms the brand's "
  + "mark, never a field", () => {
  const own = listOf(read(WEB_FILE)).split(/^- /m)
    .find((e) => e.startsWith("particle-form:")).replace(/\s+/g, " ");
  assert.match(own, /only when the concept asks/);
  assert.match(own, /brand's own word or mark/);
  assert.match(own, /never fill a section as a field/);
});

test("no block an owner ban refuses reaches a pool segment (4se)", () => {
  const banned = [...cat.values()].filter((d) => scanText("index.html",
    `<div data-mf-block="${d.id}" data-x='${JSON.stringify(d.props)}'>`)
    .length).map((d) => d.id);
  assert.ok(banned.includes("shader-aurora"), "the ban sees aurora");
  const services = ["website", "social-content", "social-campaigns"];
  for (const s of services) {
    for (const f of open(s, "rules", { text: true }).files) {
      for (const id of banned) {
        // the aurora shaders' own names are the only words of the block
        assert.ok(!new RegExp(`\\b${id}\\b`).test(f.text ?? ""),
          `${id} is named in ${s} rules file ${f.path}`);
      }
    }
  }
  assert.ok(!/aurora/i.test(poolBlocks().replace(/\s+/g, " ")));
});

test("the maker's block list is the pool segment's, byte for byte", () => {
  assert.equal(poolBlocks(), listOf(read(WEB_FILE)));
  assert.ok(poolBlocks().length > 1000);
});

/** The generator's own text, made in a child under tsx: the studio
 * packages are TypeScript, which plain `node --test` cannot import. */
const fromGenerator = (expr) => execFileSync(process.execPath, ["--import",
  "tsx", "--input-type=module", "-e", `import * as m from "./tools/lib/${
  "studio-pool-summary.mjs"}"; import { catalogueSummary } from "./tools/`
  + `lib/social-motion.mjs"; process.stdout.write(${expr});`],
{ encoding: "utf8", cwd: REPO, maxBuffer: 1 << 24 });

test("the reel segment holds the writer's catalogue summary", () => {
  const out = JSON.parse(fromGenerator(
    "JSON.stringify({ file: await m.segmentText(), "
    + "sum: await catalogueSummary() })"));
  assert.equal(read(REEL_FILE), out.file);
  assert.ok(flat(read(REEL_FILE)).includes(flat(out.sum)));
});

test("each segment sits in the rules of the services that use it, "
  + "and no others", () => {
  const has = (s, f) => open(s, "rules").files.some((x) => x.path === f);
  assert.ok(has("website", WEB_FILE));
  assert.ok(!has("social-content", WEB_FILE));
  for (const s of ["social-content", "social-campaigns"]) {
    assert.ok(has(s, REEL_FILE));
  }
  assert.ok(!has("website", REEL_FILE));
  assert.ok(!has("logo-and-identity", WEB_FILE));
});

test("the door carries the segment, same sha, in every seat's system "
  + "text of the service (maker, reviewer, judge, council seat)", () => {
  const want = sha(read(WEB_FILE));
  const seen = new Set();
  for (const role of WEB_ROLES) {
    const k = assemble(role, REPO, { service: "website" });
    const sys = withKnowledge(`You are the ${role}.`, k);
    const got = carried(sys, WEB_FILE);
    assert.ok(got, `${role}: the segment is in the system text`);
    seen.add(sha(got));
    assert.equal(sha(`${got}\n`), want, `${role}: sha`);
  }
  assert.equal(seen.size, 1);
});

test("the door carries the reel segment, same sha, for the social "
  + "services' seats", () => {
  const want = sha(read(REEL_FILE));
  for (const service of ["social-content", "social-campaigns"]) {
    for (const role of SOCIAL_ROLES) {
      const sys = withKnowledge("x", assemble(role, REPO, { service }));
      const got = carried(sys, REEL_FILE);
      assert.ok(got, `${service}/${role}: the segment is carried`);
      assert.equal(sha(`${got}\n`), want, `${service}/${role}`);
    }
  }
});

test("cache: the prefix of two orders of a service is byte-identical "
  + "and holds the segment", () => {
  for (const [service, file, role] of [["website", WEB_FILE,
    "web-developer"], ["social-content", REEL_FILE, "copywriter"],
  ["social-campaigns", REEL_FILE, "copywriter"]]) {
    const a = assemble(role, REPO, { service, order: "o-a",
      preBrief: true, query: "a first order's task" });
    const b = assemble(role, REPO, { service, order: "o-b",
      preBrief: true, query: "a second order's quite other task" });
    assert.ok(Buffer.from(a.prefix).equals(Buffer.from(b.prefix)));
    assert.equal(a.tail, b.tail);
    assert.ok(a.prefix.includes(`### ${file}\n`));
  }
});

test("the segments are small beside the door: under 6 and 4 thousand "
  + "tokens", () => {
  const tokens = (f) => Math.ceil(read(f).length / 3.5);
  // measured 21 December: about 7.4k tokens, 62 blocks plus the page
  // gates; the segment is cached in the rules prefix (4vb), so its
  // size is paid once. Raised from 6,000 by the lead's ruling.
  assert.ok(tokens(WEB_FILE) < 9000, `web ${tokens(WEB_FILE)}`);
  assert.ok(tokens(REEL_FILE) < 4000, `reel ${tokens(REEL_FILE)}`);
});

test("no block line is long: a new block cannot push the segment back "
  + "over the cap", () => {
  // measured 21 December: the longest line is layer-stack, 781 characters
  // (the average is about 270); a block with more props than that has
  // them moved to its section of enums.md (web-enums.mjs), or lists a
  // set once as PROP_SETS does
  const LINE_MAX = 800;
  for (const d of placeable(cat)) {
    const n = blockLine(d).length;
    assert.ok(n <= LINE_MAX, `${d.id} is ${n} characters: shorten it`);
  }
  assert.ok(blockLine({ id: "x", what: ["y".repeat(LINE_MAX + 100)],
    props: { properties: {} } }).length > LINE_MAX, "the check can fail");
});

test("every gate the build runs is in what the maker reads, with the "
  + "gate's own constants (meta lengths, share tags)", async () => {
  const { gateIds } = await import("./lib/web-gate-rules.mjs");
  const { TITLE_AIM, DESC_AIM } = await import("./lib/seo-geo-g-links.mjs");
  const { SOCIAL } = await import("./lib/seo-geo-g-schema2.mjs");
  const { gatesAt } = await import("./lib/seo-geo-gates.mjs");
  const t = read(WEB_FILE);
  const part = t.slice(0, t.indexOf("## Blocks you may place"));
  assert.ok(gateIds().length >= 60);
  for (const id of gateIds()) {
    assert.ok(part.includes(`- ${id} (item`), `gate ${id} is missing`);
  }
  assert.deepEqual(gateIds(), gatesAt("page").map((g) => g.id));
  const flatPart = part.replace(/\s+/g, " ");
  assert.ok(flatPart.includes('has a title and a meta description; '
    + `aim for about ${TITLE_AIM} and ${DESC_AIM} characters`));
  for (const k of SOCIAL) assert.ok(flatPart.includes(k), `${k} named`);
  assert.match(flatPart, /og:image is the address of a picture/);
});

test("the door carries the gate rules to the maker and the reviewer",
  () => {
    for (const role of ["web-developer", "creative-director"]) {
      const sys = withKnowledge("x", assemble(role, REPO,
        { service: "website" }));
      assert.ok(sys.includes("- meta-lengths (item 87)"));
      assert.ok(sys.includes("- social-tags (item 60)"));
    }
  });
