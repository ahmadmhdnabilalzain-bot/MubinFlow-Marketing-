// The knowledge map, part two (W-POOL-3, LEDGER 5di, 4gl, 4tz): web-only
// items cut from other services' copies, order steps, and the owner's
// ledger first in every prefix.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { everything, render } from "./build-pool.mjs";
import { writeCopies, copyFaults } from "./lib/pool-copies.mjs";
import { open, REPO, SERVICES, SEGMENTS, mapFaults }
  from "./lib/knowledge-pool.mjs";
import { loadMap, stripScoped } from "./lib/pool-map.mjs";
import { stepFaults, repoFaults } from "./lib/pool-checks.mjs";
import { ledgerIds, ledgerRows, digestOf, ruleInputs }
  from "./lib/ledger-digest.mjs";
import { loadSupersedes } from "./lib/ledger-supersedes.mjs";
import { ledgerCuts } from "./lib/pool-ledger-cuts.mjs";
import { assemble } from "./lib/model-door.mjs";
import { cardsFor, isActive, loadScope } from "./lib/ledger-scope.mjs";

const map = () => structuredClone(loadMap(REPO));
const door = () => JSON.parse(fs.readFileSync(path.join(REPO,
  "org/model-door.json"), "utf8"));
const read = (rel) => fs.readFileSync(path.join(REPO, rel), "utf8");
const put = (root, rel, text) => {
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.writeFileSync(path.join(root, rel), text);
};

// ---- 5. web-only items stay in the website's copies ----

const ITEMS = [["7. ", "sticky headers"], ["15. ", "horizontal page"],
  ["16. ", "cookie banner"], ["18. ", "footers"],
  ["103. ", "scroll-jacking"], ["171. ", "Escape"],
  ["- 135 and 4rn:", "concept pick"]];

test("5: the website-only items are scoped and cut from other copies",
  () => {
    const m = loadMap(REPO);
    for (const [item, word] of ITEMS) {
      const c = m.scoped.find((x) => x.item === item
        && x.file === "docs/standards/ui-bans-3.md");
      assert.ok(c, `${item} ${word}`);
      assert.deepEqual(c.services, ["website"]);
      for (const v of SERVICES.filter((x) => x !== "website"
        && x !== "seo-geo")) {
        const t = read(`pool/${v}/rules/docs/standards/ui-bans-3.md`);
        assert.ok(!t.split("\n").some((l) => l.startsWith(item)),
          `${v} carries ${item}`);
        assert.ok(t.includes("# The 200 banned patterns"));
      }
      assert.ok(read("pool/website/rules/docs/standards/ui-bans-3.md")
        .split("\n").some((l) => l.startsWith(item)), item);
    }
    const t = read("pool/logo-and-identity/rules/docs/standards/ui-bans.md");
    assert.ok(!t.includes("NO Default Scrollbars"));
    assert.ok(t.includes("Card Soup"));
  });

test("5: the door strips them from a call of another service", () => {
  const w = assemble("copywriter", REPO, { service: "website" }).prefix;
  const s = assemble("copywriter", REPO, { service: "social-content" })
    .prefix;
  assert.match(w, /\n103\. Never hijack native browser scrolling/);
  assert.doesNotMatch(s, /\n103\. Never hijack/);
  assert.doesNotMatch(s, /Never use sticky headers/);
  const both = assemble("copywriter", REPO, { service: ["website",
    "social-content"] }).prefix;
  assert.match(both, /Never use sticky headers/);
});

test("5: app-design leaves the rules, video-sheets is a study", () => {
  // our own app's look is the website's study alone (4qu, 4ui)
  assert.ok(!open("website", "rules").files.some((f) =>
    f.path === "docs/standards/app-design.md"));
  assert.ok(open("website", "studies").files.some((f) =>
    f.path === "docs/standards/app-design.md"));
  for (const f of open("social-campaigns", "studies").files) {
    assert.notEqual(f.path, "docs/standards/app-design.md");
  }
  for (const v of ["social-content", "pictures-and-video"]) {
    assert.ok(!open(v, "rules").files.some((f) =>
      f.path === "docs/standards/video-sheets.md"), v);
    assert.ok(open(v, "studies").files.some((f) =>
      f.path === "docs/standards/video-sheets.md"), v);
  }
});

test("planted: a scoped item that names no line fails the map", () => {
  const m = map();
  m.scoped.push({ file: "docs/standards/ui-bans-3.md",
    item: "999. ", services: ["website"], why: "a typo" });
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pool3-"));
  put(root, "docs/standards/ui-bans-3.md", "# T\n\n1. One\n");
  put(root, "org/knowledge-map.json", render({ ...m, sources: [{
    match: "docs/standards", services: "all", segment: "rules" }],
  leftOut: [] }));
  assert.ok(mapFaults(root).some((f) => /999\. ": 0 lines match/.test(f)));
});

test("planted: a copy that still carries a website item is a fault", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pool3-"));
  const text = "# T\n\n1. Keep\n2. Cut me\n   more of it\n3. Keep too\n";
  put(root, "docs/standards/t.md", text);
  const m = { ...map(), sources: [{ match: "docs/standards",
    services: ["website", "social-content"], segment: "rules" }],
  scoped: [{ file: "docs/standards/t.md", item: "2. ",
    services: ["website"], why: "web only" }], leftOut: [] };
  for (const s of SERVICES) for (const g of SEGMENTS) {
    m.services[s].segments[g].empty = "a small root";
  }
  put(root, "org/knowledge-map.json", render(m));
  const { files, plan } = everything(root);
  for (const f of files) put(root, f.file, f.text);
  writeCopies(root, plan.entries);
  assert.deepEqual(copyFaults(root, plan.entries), []);
  assert.equal(stripScoped(text, "docs/standards/t.md", ["social-content"],
    m), "# T\n\n1. Keep\n3. Keep too\n");
  const cp = path.join(root, "pool/social-content/rules/docs/standards/t.md");
  assert.ok(!fs.readFileSync(cp, "utf8").includes("Cut me"));
  assert.ok(fs.readFileSync(path.join(root,
    "pool/website/rules/docs/standards/t.md"), "utf8").includes("Cut me"));
  fs.writeFileSync(cp, fs.readFileSync(path.join(root,
    "pool/website/rules/docs/standards/t.md"), "utf8"));
  assert.match(copyFaults(root, plan.entries).join("\n"), /t.md/);
});

// ---- 6. order steps follow 5di and 4gl ----

const inlineSteps = (s) => open(s, "order-steps").files
  .filter((f) => f.inline).map((f) => f.path);
const listed = (s) => open(s, "order-steps").files.map((f) => f.path);
const M = "skills/marketing-strategist/playbooks/";
const P = "skills/social-media-manager/playbooks/";

test("6: planning, scheduling, making are content's; ads and replies the "
  + "ads service's (4un, 4uo)", () => {
  const content = ["annual-plan-360", "journey-channel-plan", "win-plan",
    "product-concept", "team-briefing"].map((n) => `${M}${n}.md`)
    .concat([`${P}schedule-and-publish.md`, `${P}monthly-calendar.md`,
      `${P}carousel-and-thumbnail-brief.md`, `${P}video-brief.md`]);
  // scheduling teaching is content's alone; replies are the ads
  // service's alone (the map cuts the file from the other service)
  const sched = [`${P}schedule-and-publish.md`, `${P}monthly-calendar.md`];
  for (const f of content) {
    assert.ok(inlineSteps("social-content").includes(f), f);
    assert.ok(!inlineSteps("social-campaigns").includes(f), f);
    if (!sched.includes(f)) {
      assert.ok(listed("social-campaigns").includes(f), `${f} listed`);
    } else assert.ok(!listed("social-campaigns").includes(f), f);
  }
  const ads = [`${P}boost-handoff.md`, `${P}inbox-and-dms.md`];
  for (const f of ads) {
    assert.ok(inlineSteps("social-campaigns").includes(f), f);
    assert.ok(!inlineSteps("social-content").includes(f), f);
  }
  assert.ok(listed("social-content").includes(ads[0]));
  assert.deepEqual(stepFaults(REPO, loadMap(REPO)), []);
});

test("6: website order files are not order steps of other services", () => {
  const web = ["skills/industry-playbooks/website-order.md",
    "skills/copywriter/playbooks/website-order-copy-run.md",
    "skills/seo-specialist/playbooks/site-order-seo-brief.md"];
  for (const s of SERVICES.filter((x) => x !== "website")) {
    for (const f of web) {
      assert.ok(!listed(s).includes(f), `${s} lists ${f}`);
    }
  }
  for (const f of web) assert.ok(listed("website").includes(f), f);
  assert.ok(open("seo-geo", "craft").files.some((x) => x.path === web[2]));
  assert.ok(!listed("website").includes(
    "skills/design-foundations/interface/icons-shadows-radii-borders.md"));
});

test("planted: a content step carried whole by the ads service fails",
  () => {
  const m = map();
  const f = `${P}schedule-and-publish.md`;
  const r = m.sources.find((x) => x.match === f);
  r.services = ["social-content", "social-campaigns"];
  delete r.in;
  assert.match(stepFaults(REPO, m).join("\n"),
    /schedule-and-publish.md: social-campaigns carries it whole/);
});

test("planted: a website order file in another service's steps fails", () => {
  const m = map();
  const f = "skills/industry-playbooks/website-order.md";
  m.sources = m.sources.filter((r) => r.match !== f);
  assert.match(stepFaults(REPO, m).join("\n"),
    /website order file in logo-and-identity's order steps/);
});

// ---- 7. the owner's ledger reaches every call, first ----

test("7: every ledger id that governs a service is in its prefix", () => {
  const ids = ledgerIds(read("LEDGER.md"));
  assert.ok(ids.length > 400);
  const cuts = ledgerCuts(REPO);
  for (const s of SERVICES) {
    const k = assemble("copywriter", REPO, { service: s });
    assert.match(k.prefix, /\n### docs\/ledger\/rules-in-force\.md\n/, s);
    const cut = k.prefix.slice(k.prefix.indexOf("### docs/ledger/rules-in"));
    const gone = new Set(cuts.filter((c) => !c.services.includes(s))
      .map((c) => c.item));
    const cards = new Set(cardsFor(REPO, s).map((c) => c.id));
    for (const id of ids) {
      const there = cut.includes(`\n- ${id}: `);
      // switched (4vn): the door holds the service's own rule cards
      const want = isActive(loadScope(REPO)) ? cards.has(id)
        : !gone.has(`- ${id}:`);
      assert.equal(there, want, `${s} ${id}`);
    }
  }
});

function ledgerRoot(ledgerText) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pool3-"));
  put(root, "LEDGER.md", ledgerText);
  put(root, "docs/ledger/rules-in-force.md", digestOf(ledgerText));
  put(root, "docs/standards/s.md", "# S\n\nA standard text.\n");
  const m = { ...map(), scoped: [], leftOut: [], sources: [
    { match: "LEDGER.md", services: [], segment: "rules" },
    { match: "docs/ledger/rules-in-force.md", services: "all",
      segment: "order-steps", first: true, inline: true },
    { match: "docs/standards", services: "all", segment: "rules" }] };
  for (const s of SERVICES) for (const g of SEGMENTS) {
    m.services[s].segments[g].empty = "a small root";
  }
  put(root, "org/knowledge-map.json", render(m));
  const { files, plan } = everything(root);
  for (const f of files) put(root, f.file, f.text);
  writeCopies(root, plan.entries);
  return root;
}
const LEDGER = "# L\n\n- **4aa** (2026-01-01) Owner: say one. Rule: do one.\n"
  + "- **4ab** (2026-01-02) Owner: say two. Rule: do two.\n";

test("7: the digest carries each rule's text; the ledger is only read",
  () => {
  const root = ledgerRoot(LEDGER);
  const o = open("website", "order-steps", { root, text: true }).files;
  assert.equal(o[0].path, "docs/ledger/rules-in-force.md");
  assert.ok(o[0].inline);
  assert.match(o[0].text, /- 4aa: .*do one\./);
  const r = open("website", "rules", { root, text: true }).files;
  assert.ok(!r.some((f) => f.path === "LEDGER.md"));
});

// Ids with nothing in force are not listed: those a later entry replaced
// whole, those ruled to state no rule, and headings that state none. No
// other id may be missing.
test("7: the digest names every id still in force, and is current", () => {
  const text = read("LEDGER.md");
  const d = read("docs/ledger/rules-in-force.md");
  assert.equal(d, digestOf(text, ruleInputs(REPO)));
  const rows = ledgerRows(text), gone = loadSupersedes(REPO);
  const { noRule } = ruleInputs(REPO);
  const missing = rows.filter((r) => !d.includes(`\n- ${r.id}: `)
    && !noRule[r.id]);
  for (const r of missing) {
    assert.ok(gone[r.id]?.gone === "all" || !r.body || r.body.endsWith(":")
      || /^The owner's words are in `[^`]*`( and `[^`]*`)?\.$/.test(r.body),
    `${r.id} is in force and not listed`);
  }
  assert.ok(missing.length < rows.length / 10, `${missing.length} missing`);
});

test("planted: a ledger id missing from the digest is caught", () => {
  const d = digestOf(LEDGER).replace(/- 4ab: .*\n/, "");
  assert.ok(!ledgerIds(LEDGER).every((id) => d.includes(`- ${id}: `)));
});

test("the whole repository holds to the owner's files", () => {
  assert.deepEqual(repoFaults(REPO), []);
  assert.deepEqual(mapFaults(REPO), []);
});
