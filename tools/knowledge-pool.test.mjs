// The knowledge pool as a map (LEDGER 4tt-4tz), with planted faults.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildMap, everything, render } from "./build-pool.mjs";
import { writeCopies, copyFaults } from "./lib/pool-copies.mjs";
import { search, read, open, mapAt, mapFaults, segmentsFor, openPool,
  loadPool, flatten, REPO, SERVICES, SEGMENTS, TOP_LIMIT }
  from "./lib/knowledge-pool.mjs";
import { assemble, missingRules, poolNotice, DoorRefusal, registry,
  recordOf } from "./lib/model-door.mjs";
import { expandMap, loadMap, parseCopy, MAP_FILE }
  from "./lib/pool-map.mjs";
import { retrieve, termsOf, passagesOf, passageBlock }
  from "./lib/pool-retrieve.mjs";
import { stripScoped, resolveServices, poolRecord }
  from "./lib/knowledge-pool.mjs";
import { openPool as loopPool } from "./lib/gen-loop-pool.mjs";

const put = (root, rel, text) => {
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.writeFileSync(path.join(root, rel), text);
};
const SRC = [
  { match: "skills/mine", services: ["website"] },
  { match: "skills/shared", services: "all" },
  { match: "skills/mine/checklists", services: ["website"],
    segment: "review-bar" },
];

/** A small root with its own map; builds the index and the copies. */
function mini(sources = SRC) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pool-"));
  put(root, "skills/mine/SKILL.md", "# Mine\n\nOwned pack text here.\n");
  put(root, "skills/mine/checklists/c.md", "# Check\n\nA checklist line.\n");
  put(root, "skills/shared/SKILL.md", "# Shared\n\nUsed by every one.\n");
  put(root, "docs/standards/s.md", "# S\n\nA standard text.\n");
  const map = structuredClone(loadMap(REPO));
  for (const s of SERVICES) for (const g of SEGMENTS) {
    map.services[s].segments[g].empty = "a small test root";
  }
  put(root, "org/knowledge-map.json", render({ ...map, sources: [...sources,
    { match: "docs/standards", services: "all", segment: "rules" }] }));
  return rebuild(root);
}
function rebuild(root) {
  const { files, plan } = everything(root);
  for (const f of files) put(root, f.file, f.text);
  writeCopies(root, plan.entries);
  return root;
}
const faults = (root) => copyFaults(root, everything(root).plan.entries);

test("the real map, index and copies are current and sound", () => {
  assert.deepEqual(mapFaults(REPO), []);
  const { files, plan } = everything(REPO);
  for (const f of files) assert.equal(fs.readFileSync(path.join(REPO,
    f.file), "utf8"), f.text, f.file);
  assert.deepEqual(copyFaults(REPO, plan.entries), []);
});

test("every service has the six segments, each with an entry", () => {
  const map = loadMap(REPO);
  assert.deepEqual(Object.keys(map.services), SERVICES);
  for (const s of SERVICES) {
    for (const g of SEGMENTS) {
      assert.ok(map.services[s].segments[g].holds, `${s}/${g}`);
      assert.ok(map.services[s].segments[g].when, `${s}/${g}`);
    }
  }
  assert.ok(map.services["pictures-and-video"].held);
});

test("planted: a knowledge file outside the map fails the check", () => {
  const root = mini();
  assert.deepEqual(mapFaults(root), []);
  put(root, "skills/newpack/SKILL.md", "# New\n\nNobody mapped this.\n");
  assert.match(mapFaults(root)[0], /outside the map/);
  assert.throws(() => everything(root), /not in the map/);
});

test("planted: a segment with no entry fails", () => {
  const root = mini();
  const m = JSON.parse(fs.readFileSync(path.join(root,
    "org/knowledge-map.json"), "utf8"));
  delete m.services.website.segments.taste;
  put(root, "org/knowledge-map.json", render(m));
  assert.ok(mapFaults(root).some((f) => /website\/taste: no entry/
    .test(f)));
});

test("planted: an empty segment fails unless it says why", () => {
  const root = mini();
  assert.deepEqual(mapFaults(root), []);
  const m = JSON.parse(fs.readFileSync(path.join(root,
    "org/knowledge-map.json"), "utf8"));
  delete m.services.website.segments.taste.empty;
  put(root, "org/knowledge-map.json", render(m));
  assert.ok(mapFaults(root).some((f) => /website\/taste: empty/.test(f)));
});

test("planted: a file in two segments of a service fails", () => {
  const root = mini();
  const src = path.join(root, "pool/website/craft/skills/mine/SKILL.md");
  put(root, "pool/website/rules/skills/mine/SKILL.md",
    fs.readFileSync(src, "utf8"));
  assert.ok(faults(root).some((f) => /rules.*no mapped source/.test(f)));
});

test("planted: a copy that differs, or is missing, fails", () => {
  const root = mini();
  assert.deepEqual(faults(root), []);
  const f = "pool/website/craft/skills/mine/SKILL.md";
  fs.appendFileSync(path.join(root, f), "a hand edit\n");
  assert.ok(faults(root).some((x) => /hand edit/.test(x)));
  fs.rmSync(path.join(root, f));
  assert.ok(faults(root).some((x) => /copy missing/.test(x)));
});

test("planted: a changed source makes its copies stale", () => {
  const root = mini();
  put(root, "skills/mine/SKILL.md", "# Mine\n\nChanged after the copy.\n");
  assert.ok(faults(root).some((x) => /stale/.test(x)));
  rebuild(root);
  assert.deepEqual(faults(root), []);
});

test("a copy names its source and sha in its first lines", () => {
  const root = mini();
  const t = fs.readFileSync(path.join(root,
    "pool/website/craft/skills/mine/SKILL.md"), "utf8");
  assert.match(t.split("\n")[0], /^<!-- pool-copy sha256:[0-9a-f]{16}/);
  assert.equal(parseCopy(t).source, "skills/mine/SKILL.md");
  assert.ok(t.split("\n").every((l) => l.length <= 80));
});

test("the top of the map stays small, and every call carries it", () => {
  assert.ok(poolNotice(SERVICES).length < TOP_LIMIT);
  const k = assemble("copywriter", REPO, { service: "seo-geo" });
  assert.ok(k.prefix.includes("### seo-geo"));
  assert.ok(!k.prefix.includes("### logo-and-identity"));
});

test("a call with no service is refused; so is an unknown one", () => {
  assert.throws(() => assemble("account-manager"), /no service/);
  assert.throws(() => assemble("account-manager", REPO,
    { service: "nope" }), DoorRefusal);
  assert.throws(() => openPool({}), /no service/);
});

test("same service, same prefix, whatever the role", () => {
  const roles = ["logo-designer", "creative-director", "film-editor",
    "copywriter", "quality-reviewer"];
  const ks = roles.map((r) => assemble(r, REPO,
    { service: "logo-and-identity" }));
  for (const k of ks) {
    assert.equal(k.prefix, ks[0].prefix);
    assert.deepEqual(k.pool, ks[0].pool);
  }
  assert.ok(ks[0].prefix.includes("logo-bans"));
});

test("a read-back carries the website rules; two services both", () => {
  const w = assemble("account-manager", REPO, { service: "website" });
  assert.deepEqual(w.pool.segments.map((s) => s.id),
    ["website/rules", "website/order-steps"]);
  const two = assemble("account-manager", REPO,
    { service: ["seo-geo", "logo-and-identity"] });
  assert.deepEqual(two.pool.segments.map((s) => s.id).sort(),
    ["logo-and-identity/order-steps", "logo-and-identity/rules",
      "seo-geo/order-steps", "seo-geo/rules"]);
  assert.ok(two.prefix.includes("docs/standards/logo-bans.md"));
  assert.ok(two.prefix.includes("docs/standards/seo-geo-bans.md"));
  assert.equal(recordOf(two).pool.services.length, 2);
});

test("a door never inlines a segment outside the call's rules", () => {
  const k = assemble("copywriter", REPO, { service: "seo-geo" });
  const craft = open("seo-geo", "craft", { text: "all" }).files[0];
  assert.ok(!k.prefix.includes(craft.text));
  assert.ok(!k.prefix.includes("### docs/standards/logo-bans.md"));
});

test("a rule dropped from a call is found", () => {
  const k = assemble("logo-designer", REPO,
    { service: "logo-and-identity" });
  assert.deepEqual(missingRules("logo-and-identity", k.prefix), []);
  const cut = k.prefix.replace("### docs/standards/logo-bans.md", "### x");
  assert.deepEqual(missingRules("logo-and-identity", cut),
    ["docs/standards/logo-bans.md"]);
});

test("every module of the door is mapped to a service", () => {
  const map = loadMap(REPO);
  const mapped = new Set(SERVICES.flatMap((s) => map.services[s].rules));
  const judged = new Set(open("website", "review-bar").files
    .map((f) => f.path));
  for (const m of registry(REPO).modules) {
    // a module no service inlines must sit in the review-bar segment
    assert.ok(mapped.has(m.id) || m.files.every((f) => judged.has(f)),
      m.id);
  }
});

test("the loop's interface: segments with files, sha and text", () => {
  const segs = segmentsFor("logo-and-identity", "make");
  assert.deepEqual(segs.map((s) => s.segment), ["logo-and-identity/rules",
    "logo-and-identity/craft", "logo-and-identity/taste"]);
  assert.ok(segs[0].files.every((f) => f.path && f.sha
    && (f.inline ? f.text : !("text" in f))));
  assert.ok(segs[1].files.every((f) => f.path && f.sha && !("text" in f)));
  assert.throws(() => segmentsFor("website", "zz"), /unknown step/);
});

test("search finds a planted term in a pack the role does not own", () => {
  const root = mini();
  put(root, "skills/shared/deep.md", "# Deep\n\nThe zanzibar rule.\n");
  rebuild(root);
  const hits = search("zanzibar", { root });
  assert.equal(hits[0].path, "skills/shared/deep.md");
  assert.match(read("skills/shared/deep.md", { root }), /zanzibar/);
  assert.match(read("pool/website/craft/skills/shared/deep.md", { root }),
    /zanzibar/);
  assert.equal(search("zanzibar", { root, service: "seo-geo" }).length, 1);
  assert.throws(() => read("../../etc/passwd", { root }), /not in the pool/);
});

test("map levels: services, segments, files", () => {
  assert.equal(mapAt("").length, 6);
  assert.equal(mapAt("website").length, 6);
  assert.ok(mapAt("website/rules").length > 5);
  assert.ok(flatten(loadPool().tree).length > 6000);
});

test("map is built from the sources, not from a copy of them", () => {
  // loadMap() adds the rules `byName` makes of the craft files, so the
  // build's own sources are compared once expanded the same way; and
  // the map the build writes is the map on disk
  assert.deepEqual(expandMap(REPO, buildMap(REPO)).sources,
    loadMap(REPO).sources);
  assert.equal(render(buildMap(REPO)),
    fs.readFileSync(path.join(REPO, MAP_FILE), "utf8"));
});

test("copies are a build product: open() rebuilds a missing service", () => {
  const root = mini();
  fs.rmSync(path.join(root, "pool"), { recursive: true });
  assert.ok(faults(root).some((x) => /copy missing/.test(x)));
  open("website", "craft", { root });
  assert.ok(fs.existsSync(path.join(root,
    "pool/website/craft/skills/mine/SKILL.md")));
  assert.ok(!fs.existsSync(path.join(root, "pool/seo-geo")));
});

test("pool/ is ignored by git, the map and the index are not", () => {
  const ig = fs.readFileSync(path.join(REPO, ".gitignore"), "utf8");
  assert.match(ig, /^\/pool\/$/m);
  assert.ok(fs.existsSync(path.join(REPO, "org/knowledge-map.json")));
});

test("planted: a standard no rule names is an orphan, no catch-all", () => {
  const root = mini();
  put(root, "docs/standards/brand-new.md", "# New\n\nUnmapped.\n");
  const m = JSON.parse(fs.readFileSync(path.join(root,
    "org/knowledge-map.json"), "utf8"));
  m.sources = m.sources.filter((r) => r.match !== "docs/standards");
  put(root, "org/knowledge-map.json", render(m));
  assert.ok(mapFaults(root).some((f) => /brand-new.*outside the map/
    .test(f)));
  assert.ok(!loadMap(REPO).sources.some((r) => r.match === ""
    || r.match === "docs/standards/" || r.match === "docs/standards"));
});

test("JSON sources are copied byte for byte with a .pool sidecar", () => {
  const r = "pool/website/rules/org/product-names.json";
  const src = fs.readFileSync(path.join(REPO, "org/product-names.json"));
  assert.ok(fs.readFileSync(path.join(REPO, r)).equals(src));
  assert.match(fs.readFileSync(path.join(REPO, `${r}.pool`), "utf8"),
    /source: org\/product-names\.json/);
});

test("the rules segment lists mistakes, inlines the rest; the ledger "
  + "digest rides in the order steps", () => {
  const files = open("website", "rules").files;
  const by = Object.fromEntries(files.map((f) => [f.path, f.inline]));
  assert.ok(!("LEDGER.md" in by));
  assert.ok(open("website", "order-steps").files.some((f) =>
    f.path === "docs/ledger/rules-in-force.md" && f.inline));
  assert.equal(by["org/mistakes-of-agents.json"], false);
  assert.equal(by["org/product-names.json"], true);
  assert.ok(!("docs/standards/judge-standards.md" in by));
  const rb = open("website", "review-bar").files.map((f) => f.path);
  assert.ok(rb.includes("docs/standards/judge-standards.md"));
  assert.ok(rb.includes("docs/standards/ui-bans-judge.md"));
  assert.ok(open("logo-and-identity", "rules").files.some((f) =>
    f.path === "docs/standards/card-bans.md"));
});

// ---- LEDGER 4tz: order steps whole, scoped rules, retrieved passages ----

test("a logo call carries the logo order steps whole: routes, rounds", () => {
  const k = assemble("logo-designer", REPO, { service: "logo-and-identity" });
  for (const f of ["skills/logo-designer/playbooks/build-the-routes.md",
    "skills/logo-designer/playbooks/run-the-revision-rounds.md",
    "skills/logo-designer/SKILL.md", "docs/standards/hand-offs.md"]) {
    assert.ok(k.prefix.includes(`### ${f}`), f);
    assert.ok(k.prefix.includes(fs.readFileSync(path.join(REPO, f),
      "utf8")), f);
  }
  const seo = assemble("logo-designer", REPO, { service: "seo-geo" });
  assert.ok(!seo.prefix.includes("### skills/logo-designer/"));
  assert.ok(k.pool.segments.some((s) => s.id ===
    "logo-and-identity/order-steps"));
});

test("only the files a rule names are carried; the rest are listed", () => {
  const f = open("logo-and-identity", "order-steps").files;
  assert.ok(f.some((x) => x.inline) && f.some((x) => !x.inline));
  const k = assemble("logo-designer", REPO, { service: "logo-and-identity" });
  for (const x of f.filter((y) => !y.inline).slice(0, 5)) {
    assert.ok(!k.prefix.includes(`### ${x.path}`), x.path);
  }
});

test("a website-only rule item stays out of every other service", () => {
  const win = "the 5-minute change window is the undo";
  const text = (svc) => assemble("copywriter", REPO, { service: svc }).prefix;
  assert.ok(text("website").includes(win));
  for (const s of SERVICES.filter((x) => x !== "website")) {
    assert.ok(!text(s).includes(win), s);
  }
  assert.ok(text(["website", "logo-and-identity"]).includes(win));
});

test("planted: a scoped item is cut for other services, kept for its own",
  () => {
    const map = { scoped: [{ file: "a.md", item: "- 7 and x:",
      services: ["website"] }] };
    const t = "# A\n- 6 keep\n- 7 and x: only the site\n  more of it\n"
      + "- 8 keep too\n";
    assert.equal(stripScoped(t, "a.md", ["logo-and-identity"], map),
      "# A\n- 6 keep\n- 8 keep too\n");
    assert.equal(stripScoped(t, "a.md", ["website"], map), t);
    assert.equal(stripScoped(t, "b.md", ["logo-and-identity"], map), t);
  });

test("terms and passages", () => {
  assert.deepEqual(termsOf("Build five routes; routes for a bakery logo")
    .slice(0, 2), ["routes", "build"]);
  const ps = passagesOf("a\n\n" + "word ".repeat(400) + "\n\nlast\n");
  assert.ok(ps.length >= 2 && ps.every((p) => p.from <= p.to));
});

test("retrieval: top passages of the service for the task, with ids", () => {
  const got = retrieve({ services: ["logo-and-identity"], role:
    "logo-designer", kind: "make", query: "five routes for a bakery logo "
    + "wordmark, a sign and an avatar" });
  assert.ok(got.length > 0 && got.length <= 12);
  for (const p of got) {
    assert.match(p.id, /^skills\/.+#L\d+-\d+$/);
    assert.match(p.sha, /^[0-9a-f]{16}$/);
    // makers also search the order steps: the playbooks only
    assert.match(p.segment,
      /^logo-and-identity\/(craft|taste|studies|order-steps)$/);
    if (p.segment.endsWith('/order-steps')) {
      assert.match(p.path, /\/playbooks\//);
    }
  }
  assert.ok(got.some((p) => p.path.startsWith("skills/logo-designer/")));
  assert.deepEqual(retrieve({ services: ["seo-geo"], role: "copywriter",
    query: "" }), []);
  assert.throws(() => retrieve({ services: ["seo-geo"], role: "x",
    kind: "zz", query: "words here" }), /unknown step kind/);
  assert.match(passageBlock(got), /### skills\//);
});

test("the passages ride the message and the record, never the system", () => {
  const base = assemble("logo-designer", REPO,
    { service: "logo-and-identity" });
  const k = assemble("logo-designer", REPO, { service: "logo-and-identity",
    query: "five routes for a bakery logo wordmark sign avatar" });
  assert.equal(k.prefix, base.prefix);
  assert.ok(k.passageBlock.includes("## Passages of your service's pool"));
  assert.ok(!k.tail.includes("## Passages"));
  assert.equal(k.pool.passages.length, k.passages.length);
  assert.ok(k.pool.passages.every((p) => p.id && p.sha));
  assert.equal(base.pool.passages, undefined);
  assert.equal(recordOf(k).pool.passages.length, k.passages.length);
});

test("pack scopes are dropped at the pool boundary; unknown refuses", () => {
  assert.deepEqual(resolveServices(["always", "website"]), ["website"]);
  assert.deepEqual(resolveServices(["logo", "website", "logo"]),
    ["logo-and-identity", "website"]);
  assert.deepEqual(poolRecord(["always", "seo-geo"]).services, ["seo-geo"]);
  // a scope that is no longer sold is unknown, not silently dropped
  assert.throws(() => resolveServices(["website", "agency-only"]),
    /no service "agency-only"/);
  assert.throws(() => resolveServices(["always"]), /names no service/);
  assert.throws(() => resolveServices(["website", "zzz"]),
    /no service "zzz"/);
  assert.throws(() => resolveServices([]), /names no service/);
});

test("the loop's real pool takes pack scopes too, refuses unknown", () => {
  const p = loopPool({ id: "j", services: ["always", "website"] },
    undefined, {});
  assert.deepEqual(p.services, ["website"]);
  assert.throws(() => loopPool({ id: "j", services: ["always", "zzz"] },
    undefined, {}), /no service "zzz"/);
});

test("every pack-scope id of org/services.json resolves or is ignored", () => {
  const ids = JSON.parse(fs.readFileSync(path.join(REPO,
    "org/services.json"), "utf8")).services.map((s) => s.id);
  for (const id of ids) {
    const map = loadMap(REPO);
    if (map.ignore.includes(id)) continue;
    assert.equal(resolveServices([id]).length, 1, id);
  }
});
