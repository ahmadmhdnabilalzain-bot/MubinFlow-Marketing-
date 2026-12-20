// The knowledge map, part two (W-POOL-3, LEDGER 4rw, 4gl, 4tz): web-only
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
import { ledgerIds, digestOf } from "./lib/ledger-digest.mjs";
import { assemble } from "./lib/model-door.mjs";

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
  for (const v of ["website", "social-campaigns"]) {
    assert.ok(!open(v, "rules").files.some((f) =>
      f.path === "docs/standards/app-design.md"), v);
    assert.ok(open(v, "studies").files.some((f) =>
      f.path === "docs/standards/app-design.md"), v);
  }
  for (const v of ["social-content", "ugc-photo-video"]) {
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

// ---- 6. order steps follow 4rw and 4gl ----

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
  for (const f of content) {
    assert.ok(inlineSteps("social-content").includes(f), f);
    assert.ok(!inlineSteps("social-campaigns").includes(f), f);
    assert.ok(listed("social-campaigns").includes(f), `${f} listed`);
  }
  for (const f of [`${P}boost-handoff.md`, `${P}inbox-and-dms.md`]) {
    assert.ok(inlineSteps("social-campaigns").includes(f), f);
    assert.ok(!inlineSteps("social-content").includes(f), f);
    assert.ok(listed("social-content").includes(f), `${f} listed`);
  }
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
  delete m.sources.find((r) => r.match === f).in;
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

test("7: every ledger id in force is in every service's prefix", () => {
  const ids = ledgerIds(read("LEDGER.md"));
  assert.ok(ids.length > 400);
  for (const s of SERVICES) {
    const k = assemble("copywriter", REPO, { service: s });
    const paths = k.prefix.split("\n").filter((l) => l.startsWith("### "))
      .slice(0, 1);
    assert.match(paths[0], /LEDGER\.md|rules-in-force\.md/, s);
    const cut = k.prefix.slice(0, k.prefix.indexOf("### docs/standards"));
    for (const id of ids) {
      assert.ok(cut.includes(`- ${id}:`) || cut.includes(`**${id}**`),
        `${s} lacks ${id}`);
    }
  }
});

function ledgerRoot(ledgerText, max) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pool3-"));
  put(root, "LEDGER.md", ledgerText);
  put(root, "docs/ledger/rules-in-force.md", digestOf(ledgerText));
  put(root, "docs/standards/s.md", "# S\n\nA standard text.\n");
  const m = { ...map(), scoped: [], leftOut: [], sources: [
    { match: "LEDGER.md", services: "all", segment: "rules", first: true,
      inline: "if-under", max },
    { match: "docs/ledger/rules-in-force.md", services: "all",
      segment: "rules", first: true, inline: "if-over", of: "LEDGER.md",
      max },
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

test("7: a small ledger is carried whole, first; a big one by digest", () => {
  const small = ledgerRoot(LEDGER, 10_000);
  const a = open("website", "rules", { root: small, text: true }).files;
  assert.equal(a[0].path, "LEDGER.md");
  assert.ok(a[0].inline);
  assert.ok(!a.find((f) => f.path.endsWith("rules-in-force.md")).inline);
  const big = ledgerRoot(LEDGER, 50);
  const b = open("website", "rules", { root: big, text: true }).files;
  assert.equal(b[0].path, "docs/ledger/rules-in-force.md");
  assert.ok(b[0].inline);
  assert.match(b[0].text, /- 4aa: .*\| do one\./);
  assert.ok(!b.find((f) => f.path === "LEDGER.md").inline);
  assert.ok(b[0].text.length < LEDGER.length * 10);
});

test("7: the digest names every id of the ledger, and is current", () => {
  const text = read("LEDGER.md");
  const d = read("docs/ledger/rules-in-force.md");
  assert.equal(d, digestOf(text));
  for (const id of ledgerIds(text)) assert.ok(d.includes(`- ${id}: `), id);
  assert.ok(d.length < text.length / 2);
});

test("planted: a ledger id missing from the digest is caught", () => {
  const d = digestOf(LEDGER).replace(/- 4ab: .*\n/, "");
  assert.ok(!ledgerIds(LEDGER).every((id) => d.includes(`- ${id}: `)));
});

test("the whole repository holds to the owner's files", () => {
  assert.deepEqual(repoFaults(REPO), []);
  assert.deepEqual(mapFaults(REPO), []);
});
